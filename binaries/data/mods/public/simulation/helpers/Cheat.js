let g_GaiaDecorationTemplates;

function GetGaiaDecorationTemplates()
{
	g_GaiaDecorationTemplates ??= new Set(Engine.QueryInterface(SYSTEM_ENTITY, IID_TemplateManager)
		.FindAllTemplates(true).filter(template => template.startsWith("actor|props/special/eyecandy/")));
	return g_GaiaDecorationTemplates;
}

function CanRemoveGaiaEntity(entity)
{
	if (!Number.isInteger(entity) || !Engine.QueryInterface(entity, IID_Position)?.IsInWorld())
		return false;

	const ownership = Engine.QueryInterface(entity, IID_Ownership);
	if (ownership)
		return ownership.GetOwner() == 0;

	const template = Engine.QueryInterface(SYSTEM_ENTITY, IID_TemplateManager).GetCurrentTemplateName(entity);
	return !!template?.startsWith("actor|");
}

function IsGaiaPlacement(placement)
{
	if (!placement || typeof placement.template != "string" ||
		!Number.isFinite(placement.x) || !Number.isFinite(placement.z) ||
		placement.angle !== undefined && (!Number.isFinite(placement.angle) || Math.abs(placement.angle) > 2 * Math.PI))
		return false;

	const { x, z, template } = placement;
	const size = Engine.QueryInterface(SYSTEM_ENTITY, IID_Terrain).GetMapSize();
	if (x < 0 || z < 0 || x >= size || z >= size)
		return false;

	const halfSize = size / 2;
	if (Engine.QueryInterface(SYSTEM_ENTITY, IID_RangeManager).GetLosCircular() &&
		(x - halfSize) ** 2 + (z - halfSize) ** 2 >= halfSize ** 2)
		return false;

	if (template.startsWith("actor|"))
		return GetGaiaDecorationTemplates().has(template);

	return /^(?:gaia|units|structures)(?:\/[a-z0-9_-]+)+$/.test(template) &&
		Engine.QueryInterface(SYSTEM_ENTITY, IID_TemplateManager).TemplateExists(template);
}

function GetWholeMapRange()
{
	return Math.ceil(Math.SQRT2 * Engine.QueryInterface(SYSTEM_ENTITY, IID_Terrain).GetMapSize());
}

function DepleteCheatResource(target)
{
	const supply = Engine.QueryInterface(target, IID_ResourceSupply);
	if (supply.IsInfinite())
		Engine.DestroyEntity(target);
	else
		supply.TakeResources(supply.GetCurrentAmount());
}

function GetRepairCrewRate(entity)
{
	const cmpIdentity = Engine.QueryInterface(entity, IID_Identity);
	if (!cmpIdentity?.HasClass("Human") || cmpIdentity.HasClass("Cavalry") || cmpIdentity.HasClass("Elephant"))
		return 0;

	return Engine.QueryInterface(entity, IID_Builder)?.GetRate() ?? 1;
}

function Cheat(input)
{
	if (input.player < 0)
		return;

	const cmpPlayerManager = Engine.QueryInterface(SYSTEM_ENTITY, IID_PlayerManager);
	const playerEnt = cmpPlayerManager.GetPlayerByID(input.player);
	if (playerEnt == INVALID_ENTITY)
		return;
	const cmpPlayer = Engine.QueryInterface(playerEnt, IID_Player);
	if (!InitAttributes.settings.CheatsEnabled)
		return;

	const cmpGuiInterface = Engine.QueryInterface(SYSTEM_ENTITY, IID_GuiInterface);
	const cmpPopulationManager = Engine.QueryInterface(SYSTEM_ENTITY, IID_PopulationCapManager);

	switch (input.action)
	{
	case "gaiaPlace":
		if (!Array.isArray(input.placements))
			return;
		for (const entity of new Set(Array.isArray(input.removals) ? input.removals : []))
			if (CanRemoveGaiaEntity(entity))
				Engine.DestroyEntity(entity);

		for (const placement of input.placements)
		{
			if (!IsGaiaPlacement(placement))
				continue;
			const entity = Engine.AddEntity(placement.template);
			if (!entity)
				continue;
			Engine.QueryInterface(entity, IID_Ownership)?.SetOwner(0);
			const position = Engine.QueryInterface(entity, IID_Position);
			position?.JumpTo(placement.x, placement.z);
			position?.SetYRotation(placement.angle ?? 0);
		}
		return;
	case "addresource":
		if (isNaN(input.parameter))
			return;
		cmpPlayer.AddResource(input.text, input.parameter);
		return;
	case "revealmap":
		Engine.QueryInterface(SYSTEM_ENTITY, IID_RangeManager).SetLosRevealWholeMapForAll(true);
		return;
	case "maxpopulation":
		cmpPlayer.SetPopulationBonuses(cmpPopulationManager.GetPopulationCap() + 500);
		return;
	case "changemaxpopulation":
	{
		Engine.QueryInterface(SYSTEM_ENTITY, IID_ModifiersManager).AddModifiers("cheat/maxpopulation", {
			"Player/MaxPopulation": [{ "affects": ["Player"], "add": 500 }],
		}, playerEnt);
		return;
	}
	case "convertunit":
	{
		if (isNaN(input.parameter))
			return;
		const playerID = (input.parameter > -1 && QueryPlayerIDInterface(input.parameter) || cmpPlayer).GetPlayerID();
		for (const ent of input.selected)
			Engine.QueryInterface(ent, IID_Ownership)?.SetOwner(playerID);
		return;
	}
	case "killunits":
		for (const ent of input.selected)
		{
			const cmpHealth = Engine.QueryInterface(ent, IID_Health);
			if (cmpHealth)
				cmpHealth.Kill();
			else
				Engine.DestroyEntity(ent);
		}
		return;
	case "defeatplayer":
		if (isNaN(input.parameter))
			return;
		QueryPlayerIDInterface(input.parameter)?.Defeat(
			markForTranslation("%(player)s has been defeated (cheat).")
		);
		return;
	case "createunits":
	{
		if (isNaN(input.player) || isNaN(input.parameter))
			return;

		const cmpTrainer = input.selected.length && Engine.QueryInterface(input.selected[0], IID_Trainer);
		if (!cmpTrainer)
		{
			cmpGuiInterface.PushNotification({
				"type": "text",
				"players": [input.player],
				"message": markForTranslation("You need to select a building that trains units."),
				"translateMessage": true
			});
			return;
		}

		let owner = input.player;
		const cmpOwnership = Engine.QueryInterface(input.selected[0], IID_Ownership);
		if (cmpOwnership)
			owner = cmpOwnership.GetOwner();
		for (let i = 0; i < Math.min(input.parameter, cmpPlayer.GetMaxPopulation() - cmpPlayer.GetPopulationCount()); ++i)
		{
			const batch = new cmpTrainer.Item(input.templates[i % input.templates.length], 1, input.selected[0], null);
			batch.player = owner;
			batch.Finish();
			if (!batch.IsFinished())
				batch.Stop();
		}
		return;
	}
	case "repaircrew":
		cmpPlayer.ToggleRepairCrew(undefined, input.selected);
		return;
	case "speed":
	case "storage":
	case "range":
	{
		const match = /^(\d+)$/.exec(String(input.parameter ?? "").trim());
		const speed = match ? +match[1] : 0;
		if (speed < 1 || speed > 1000)
		{
			cmpGuiInterface.PushNotification({
				"type": "text",
				"players": [input.player],
				"message": input.action == "speed" ? markForTranslation("Use speed with a whole-number multiplier from 1 to 1000.") :
					input.action == "storage" ? markForTranslation("Use storage with a whole-number multiplier from 1 to 1000.") :
						markForTranslation("Use range with a whole-number multiplier from 1 to 1000."),
				"translateMessage": true
			});
			return;
		}

		for (const entity of new Set(input.selected))
		{
			const health = Engine.QueryInterface(entity, IID_Health);
			if (!health || !IsOwnedByPlayer(input.player, entity))
				continue;

			if (input.action == "storage" && Engine.QueryInterface(entity, IID_ResourceGatherer))
			{
				health.SetCheatStorage(speed);
				Engine.QueryInterface(entity, IID_UnitAI)?.MakeCheatPassive();
			}
			else if (input.action == "speed" && Engine.QueryInterface(entity, IID_UnitMotion))
			{
				health.SetCheatMovementSpeed(speed, true);
				Engine.QueryInterface(entity, IID_UnitAI)?.MakeCheatPassive();
			}
			else if (input.action == "range" &&
				(Engine.QueryInterface(entity, IID_Identity)?.HasClass("Unit") ||
				Engine.QueryInterface(entity, IID_Identity)?.HasClass("Structure")))
				health?.SetCheatRange(speed);
		}
		return;
	}
	case "onePunchMan":
	case "god":
	case "devil":
	{
		if (String(input.parameter ?? "").trim())
		{
			cmpGuiInterface.PushNotification({
				"type": "text",
				"players": [input.player],
				"message": markForTranslation("Enter the hero cheat without arguments."),
				"translateMessage": true
			});
			return;
		}

		const kind = input.action;
		const template = {
			"onePunchMan": "special/one_punch_hero",
			"god": "special/god_hero",
			"devil": "special/devil_hero"
		}[kind];
		const cmpTemplateManager = Engine.QueryInterface(SYSTEM_ENTITY, IID_TemplateManager);
		for (const entity of new Set(input.selected))
		{
			const cmpHealth = Engine.QueryInterface(entity, IID_Health);
			const cmpIdentity = Engine.QueryInterface(entity, IID_Identity);
			if (!IsOwnedByPlayer(input.player, entity) || !cmpHealth?.GetHitpoints() ||
				!cmpIdentity?.HasClass("Unit") || cmpIdentity.HasClass("Ship") ||
				!Engine.QueryInterface(entity, IID_UnitMotion))
				continue;

			const previousKind = cmpHealth.cheatHeroKind ?? (cmpHealth.onePunchOriginalTemplate ? "onePunchMan" : undefined);
			const previousStance = Engine.QueryInterface(entity, IID_UnitAI)?.GetStanceName();
			const originalTemplate = cmpTemplateManager.GetCurrentTemplateName(entity);
			const replacement = originalTemplate == template ? entity : ChangeEntityTemplate(entity, template);
			if (!replacement)
				continue;

			const health = Engine.QueryInterface(replacement, IID_Health);
			health.cheatHeroKind = kind;
			health.cheatOnePunchMan = true;
			health.onePunchOriginalTemplate ??= originalTemplate;
			health.cheatGhandi = kind == "god" || kind == "onePunchMan" && previousKind == kind && !!health.cheatGhandi;
			if (kind == "onePunchMan" && !previousKind)
				health.SetCheatMovementSpeed(1, true);
			else if (health.cheatMovementSpeed === undefined)
				health.SetCheatMovementSpeed(kind == "onePunchMan" ? 1 : 50);
			const cmpUnitAI = Engine.QueryInterface(replacement, IID_UnitAI);
			if (replacement == entity)
			{
				if (kind == "onePunchMan")
					health.SetCheatRange(1);
				Engine.QueryInterface(entity, IID_RangeOverlayManager)?.RegenerateRangeOverlays(false);
				continue;
			}
			if (!previousKind)
			{
				delete health.cheatImmortal;
				health.SetHitpoints(health.GetMaxHitpoints());
				cmpUnitAI?.SwitchToStance("passive");
			}
			else if (previousStance && !Engine.QueryInterface(replacement, IID_Position)?.IsInWorld())
				cmpUnitAI?.SetStance(previousStance);
			cmpUnitAI?.Stop(false);

			const holder = Engine.QueryInterface(replacement, IID_Garrisonable)?.HolderID() ||
				Engine.QueryInterface(replacement, IID_Turretable)?.HolderID();
			if (holder)
				QueryOwnerInterface(holder, IID_Player)?.TrackRepairCrewTarget(holder);
		}
		return;
	}
	case "ghandi":
	{
		const parameter = String(input.parameter ?? "").trim().toLowerCase();
		if (parameter != "on" && parameter != "off")
			return;

		for (const entity of new Set(input.selected))
		{
			const health = Engine.QueryInterface(entity, IID_Health);
			if (!IsOwnedByPlayer(input.player, entity) || !health?.onePunchOriginalTemplate ||
				(health.cheatHeroKind ?? "onePunchMan") != "onePunchMan")
				continue;

			health.cheatGhandi = parameter == "on";
			Engine.QueryInterface(entity, IID_RangeOverlayManager)?.RegenerateRangeOverlays(false);
			Engine.QueryInterface(entity, IID_UnitAI)?.Stop(false);
		}
		return;
	}
	case "kamikaze":
	{
		if (String(input.parameter ?? "").trim())
			return;

		const source = input.selected.find(entity => IsOwnedByPlayer(input.player, entity) &&
			Engine.QueryInterface(entity, IID_Identity)?.HasClass("Structure") &&
			Engine.QueryInterface(entity, IID_Position)?.IsInWorld());
		if (!source)
		{
			cmpGuiInterface.PushNotification({
				"type": "text",
				"players": [input.player],
				"message": markForTranslation("Select one of your buildings to use kamikaze."),
				"translateMessage": true
			});
			return;
		}

		const rally = Engine.QueryInterface(source, IID_RallyPoint);
		const flag = rally?.GetPositions(input.player)[0];
		const origin = Engine.QueryInterface(source, IID_Position).GetPosition();
		const destination = flag || origin;
		cmpPlayer.LaunchKamikazeBird({
			source,
			"origin": { "x": origin.x, "z": origin.z },
			"destination": { "x": destination.x, "z": destination.z },
			"target": flag ? rally.GetData(input.player)[0]?.target || INVALID_ENTITY : source,
			"remaining": flag ? 3 : 1,
			"fullImpact": !flag
		}, 0);
		return;
	}
	case "immortal":
		for (const entity of new Set(input.selected))
		{
			const cmpIdentity = Engine.QueryInterface(entity, IID_Identity);
			const cmpHealth = Engine.QueryInterface(entity, IID_Health);
			if (cmpHealth && (cmpIdentity?.HasClass("Unit") || cmpIdentity?.HasClass("Structure")))
				cmpHealth.cheatImmortal = !cmpHealth.cheatImmortal;
		}
		return;
	case "fastactions":
	{
		const cmpModifiersManager = Engine.QueryInterface(SYSTEM_ENTITY, IID_ModifiersManager);
		if (cmpModifiersManager.HasAnyModifier("cheat/fastactions", playerEnt))
			cmpModifiersManager.RemoveAllModifiers("cheat/fastactions", playerEnt);
		else
			cmpModifiersManager.AddModifiers("cheat/fastactions", {
				"Cost/BuildTime": [{ "affects": [["Structure"], ["Unit"]], "multiply": 0.01 }],
				"ResourceGatherer/BaseSpeed": [{ "affects": [["Structure"], ["Unit"]], "multiply": 1000 }],
				"Pack/Time": [{ "affects": [["Structure"], ["Unit"]], "multiply": 0.01 }],
				"Upgrade/Time": [{ "affects": [["Structure"], ["Unit"]], "multiply": 0.01 }],
				"Researcher/TechCostMultiplier/time": [{ "affects": [["Structure"], ["Unit"]], "multiply": 0.01 }]
			}, playerEnt);
		return;
	}
	case "changephase":
	{
		const cmpTechnologyManager = Engine.QueryInterface(playerEnt, IID_TechnologyManager);
		if (!cmpTechnologyManager)
			return;

		// store the phase we want in the next input parameter
		let parameter;
		if (!cmpTechnologyManager.IsTechnologyResearched("phase_town"))
			parameter = "phase_town";
		else if (!cmpTechnologyManager.IsTechnologyResearched("phase_city"))
			parameter = "phase_city";
		else
			return;

		const civ = Engine.QueryInterface(playerEnt, IID_Identity).GetCiv();
		parameter += TechnologyTemplates.Has(parameter + "_" + civ) ? "_" + civ : "_generic";

		Cheat({
			"player": input.player,
			"action": "researchTechnology",
			"parameter": parameter,
			"selected": input.selected
		});
		return;
	}
	case "researchTechnology":
	{
		if (!input.parameter.length)
			return;

		let techname = input.parameter;
		const cmpTechnologyManager = Engine.QueryInterface(playerEnt, IID_TechnologyManager);
		if (!cmpTechnologyManager)
			return;

		// check, if building is selected
		if (input.selected[0])
		{
			const cmpResearcher = Engine.QueryInterface(input.selected[0], IID_Researcher);
			if (cmpResearcher)
			{
				// try to spilt the input
				const tmp = input.parameter.split(/\s+/);
				const number = +tmp[0];

				// check, if valid number was parsed.
				if (!isNaN(number))
				{
					// get name of tech
					const techs = cmpResearcher.GetTechnologiesList();
					if (number > 0 && number <= techs.length)
					{
						const tech = techs[number-1];
						if (!tech)
							return;

						// get name of tech
						if (tech.pair)
							techname = tech.pair[tmp[1] === "1" ? 1 : 0];
						else
							techname = tech;
					}
					else
						return;
				}
			}
		}

		if (TechnologyTemplates.Has(techname))
			cmpTechnologyManager.ResearchTechnology(techname);
		return;
	}
	case "metaCheat":
		cmpPlayer.ToggleRepairCrew(true);
		for (const resource of Resources.GetCodes())
			Cheat({ "player": input.player, "action": "addresource", "text": resource, "parameter": input.parameter });
		Cheat({ "player": input.player, "action": "maxpopulation" });
		Cheat({ "player": input.player, "action": "changemaxpopulation" });
		Cheat({ "player": input.player, "action": "fastactions" });
		for (let i = 0; i < 2; ++i)
			Cheat({ "player": input.player, "action": "changephase", "selected": input.selected });
		return;
	case "playRetro":
	{
		const play = input.parameter.toLowerCase() != "off";
		cmpGuiInterface.PushNotification({
			"type": "play-tracks",
			"tracks": play && input.parameter.split(" "),
			"lock": play,
			"players": [input.player]
		});
		return;
	}
	default:
		warn("Cheat '" + input.action + "' is not implemented");
		return;
	}
}

Engine.RegisterGlobal("Cheat", Cheat);
Engine.RegisterGlobal("IsGaiaPlacement", IsGaiaPlacement);
Engine.RegisterGlobal("CanRemoveGaiaEntity", CanRemoveGaiaEntity);
Engine.RegisterGlobal("GetGaiaDecorationTemplates", GetGaiaDecorationTemplates);
Engine.RegisterGlobal("GetWholeMapRange", GetWholeMapRange);
Engine.RegisterGlobal("GetRepairCrewRate", GetRepairCrewRate);
Engine.RegisterGlobal("DepleteCheatResource", DepleteCheatResource);
