class GaiaEditor
{
	constructor()
	{
		this.panel = Engine.GetGUIObjectByName("gaiaEditor");
		this.category = Engine.GetGUIObjectByName("gaiaCategory");
		this.variant = Engine.GetGUIObjectByName("gaiaVariant");
		this.search = Engine.GetGUIObjectByName("gaiaSearch");
		this.previewImage = Engine.GetGUIObjectByName("gaiaPreviewImage");
		this.previewMessage = Engine.GetGUIObjectByName("gaiaPreviewMessage");
		this.modelButton = Engine.GetGUIObjectByName("gaiaModel");
		this.modelButton.onPress = () => this.setModelPreview(!this.modelPreviewEnabled);
		this.resourceIcon = Engine.GetGUIObjectByName("gaiaResourceIcon");
		this.burstMode = Engine.GetGUIObjectByName("gaiaBurstMode");
		this.burstMode.onPress = () => {
			this.cancelPaint();
			this.spacing.enabled = this.burstMode.checked;
			this.updateInstructions();
		};
		this.search.onTextEdit = this.updateVariants.bind(this);
		this.variant.onSelectionChange = this.updatePreview.bind(this);
		this.undoButton = Engine.GetGUIObjectByName("gaiaUndo");
		this.modeButton = Engine.GetGUIObjectByName("gaiaMode");
		this.instructions = Engine.GetGUIObjectByName("gaiaInstructions");
		this.spacing = Engine.GetGUIObjectByName("gaiaBrushSpacing");
		this.spacing.min_value = 25;
		this.spacing.max_value = 150;
		this.spacing.value = 50;
		const spacingLabel = Engine.GetGUIObjectByName("gaiaBrushSpacingLabel");
		this.spacing.onValueChange = () => {
			this.brush = undefined;
			spacingLabel.caption = sprintf(translate("Brush spacing: %(percent)s%%"), {
				"percent": Math.round(this.spacing.value)
			});
		};
		this.spacing.onValueChange();
		this.category.onSelectionChange = this.updateVariants.bind(this);
		this.undoButton.onPress = this.undo.bind(this);
		this.modeButton.onPress = () => this.setRemoving(!this.removing);
		Engine.GetGUIObjectByName("gaiaFinish").onPress = this.finish.bind(this);

		const root = "simulation/templates/";
		const templates = ["gaia/", "units/", "structures/"].flatMap(directory =>
			Engine.ListDirectoryFiles(root + directory, "*.xml", true).map(file => file.slice(root.length, -4)));
		const wheatField = "structures/generic_field";
		templates.push(...Engine.GuiInterfaceCall("GetGaiaDecorationTemplates"));

		this.catalog = [
			["gaia/tree/", translate("Trees")],
			["gaia/ore/", translate("Gold and metal deposits")],
			["gaia/rock/", translate("Stone deposits")],
			["gaia/fruit/", translate("Fruit and berries")],
			["gaia/fauna_", translate("Animals")],
			["gaia/fish/", translate("Fish")],
			[wheatField, translate("Grain fields")],
			["gaia/treasure/", translate("Treasures")],
			["gaia/ruins/", translate("Ruins")],
			["actor|props/special/eyecandy/", translate("Decorations")],
			["units/", translate("Gaia units")],
			["structures/", translate("Gaia buildings")],
		].map(([prefix, label]) => ({
			label,
			"entries": templates.filter(template => template.startsWith(prefix) &&
				(prefix != "structures/" || template != wheatField)).sort().map(template => {
				const name = template.slice(prefix.length).replace(/\.xml$/, "")
					.replaceAll("_", " ").replaceAll("/", " / ");
				const title = template == wheatField ? translate("Wheat Field") :
					name.charAt(0).toUpperCase() + name.slice(1);
				return { template, title, "searchText": this.normalizeSearch(template + " " + title + " " + label) };
			})
		})).filter(group => group.entries.length);
		this.category.list = this.catalog.map(group => group.label);
		this.category.selected = 0;
		this.updateVariants();
	}

	normalizeSearch(text)
	{
		const accents = { "á": "a", "é": "e", "í": "i", "ó": "o", "ú": "u", "ü": "u", "ñ": "n" };
		return text.toLowerCase().replace(/[áéíóúüñ]/g, letter => accents[letter])
			.replace(/[\u0300-\u036f]/g, "").replace(/[\s_./|\-]+/g, " ").trim();
	}

	updateVariants()
	{
		this.cancelPaint();
		const query = this.normalizeSearch(this.search.caption);
		const terms = query ? query.split(" ") : [];
		const entries = query ? this.catalog.flatMap(group =>
			group.entries.filter(entry => terms.every(term => entry.searchText.includes(term)))) :
			this.catalog[this.category.selected]?.entries || [];
		const previous = this.variant.list_data[this.variant.selected];

		this.category.enabled = !this.removing && !query;
		this.variant.enabled = !this.removing && !!entries.length;
		this.variant.list = entries.length ? entries.map(entry => entry.title) : [translate("No matching objects")];
		this.variant.list_data = entries.map(entry => entry.template);
		this.variant.selected = entries.length ? Math.max(0, this.variant.list_data.indexOf(previous)) : -1;
		this.updatePreview();
	}

	updatePreview()
	{
		const template = this.variant.list_data[this.variant.selected];
		const data = template && !template.startsWith("actor|") &&
			Engine.GuiInterfaceCall("GetTemplateData", { "templateName": template, "player": 0 });
		const supply = template && !template.startsWith("actor|") && Engine.GetTemplate(template)?.ResourceSupply?.Type;
		const resources = supply ? [supply.split(".")[0]] : Object.keys(data?.treasure?.resources || {});
		this.clearModelPreview();
		this.modelButton.enabled = !this.removing && !!template;
		if (!this.modelButton.enabled)
			this.setModelPreview(false);
		this.resourceIcon.caption = resources.map(resourceIcon).join("  ");
		this.previewImage.show_actor_preview = !!template;
		this.previewMessage.hidden = !!template;
		this.refreshPanelModel();
	}

	refreshPanelModel()
	{
		Engine.SetActorPreview(this.variant.list_data[this.variant.selected] || "", this.angle || 0);
	}

	setModelPreview(enabled)
	{
		this.modelPreviewEnabled = enabled;
		this.modelButton.caption = enabled ? translate("Hide terrain preview") : translate("Show on terrain");
		Engine.SetCameraKeyboardZoomEnabled(!enabled);
		if (!enabled)
		{
			this.rotationOrigin = undefined;
			this.clearModelPreview();
		}
		this.updateInstructions();
	}

	updateInstructions()
	{
		const text = this.removing ? translate("Click a Gaia object to mark it for removal.") :
			this.burstMode.checked ? translate("Hold or drag to paint in burst mode.") :
				translate("Click for one copy. Hold for 3 seconds for 100.");
		this.instructions.caption = this.modelPreviewEnabled ?
			text + "\n" + translate("Right-drag or use + and − to rotate.") : text;
	}

	clearModelPreview()
	{
		if (this.modelPreview)
			Engine.GuiInterfaceCall("ClearGaiaPreviews", [this.modelPreview]);
		this.modelPreview = undefined;
	}

	updateModelAtCursor(x, y, overGui)
	{
		if (!this.modelPreviewEnabled)
			return;

		if (overGui && !this.rotationOrigin)
		{
			this.clearModelPreview();
			return;
		}

		const template = this.variant.list_data[this.variant.selected];
		const { x: worldX, z: worldZ } = this.rotationOrigin || Engine.GetTerrainAtScreenPoint(x, y);
		const placement = { template, "x": worldX, "z": worldZ, "angle": this.angle };
		if (this.modelPreview)
			Engine.GuiInterfaceCall("MoveGaiaModelPreview", { "entity": this.modelPreview, ...placement });
		else
			this.modelPreview = Engine.GuiInterfaceCall("AddGaiaPreview", placement);
	}

	start()
	{
		this.player = Engine.GetPlayerID();
		this.placements = [];
		this.removals = new Set();
		this.history = [];
		this.angle = 0;
		this.burstMode.checked = false;
		this.setModelPreview(false);
		this.setRemoving(false);
		this.undoButton.enabled = false;
		this.active = true;
		g_PauseControl.setGaiaPaused(true);
		g_PlayerViewControl.setGaiaPerspective(-1, false);
		this.panel.hidden = false;
	}

	finish()
	{
		if (!this.active)
			return;

		this.active = false;
		Engine.SetActorPreview("", 0);
		this.setModelPreview(false);
		this.cancelPaint();
		this.panel.hidden = true;
		Engine.GuiInterfaceCall("ClearGaiaPreviews", this.placements.map(placement => placement.preview));
		for (const entity of this.removals)
			Engine.GuiInterfaceCall("MarkGaiaRemoval", { entity, "marked": false });
		g_PlayerViewControl.setGaiaPerspective(this.player, true);
		if (this.placements.length || this.removals.size)
			Engine.PostNetworkCommand({
				"type": "gaia-place",
				"placements": this.placements.map(({ template, x, z, angle }) => ({ template, x, z, angle })),
				"removals": [...this.removals]
			});
		this.placements = [];
		this.removals.clear();
		this.history = [];
		g_PauseControl.setGaiaPaused(false);
	}

	handleInput(ev)
	{
		if (this.modelPreviewEnabled && ev.type == "hotkeypress" &&
			["session.gaia.rotatepositive", "session.gaia.rotatenegative"].includes(ev.hotkey))
		{
			const direction = ev.hotkey == "session.gaia.rotatepositive" ? 1 : -1;
			this.angle = (this.angle + direction * Math.PI / 12) % (2 * Math.PI);
			this.refreshPanelModel();
			return true;
		}

		if (ev.type != "mousebuttondown" && ev.type != "mousebuttonup")
			return false;
		if (ev.button != SDL_BUTTON_LEFT && ev.button != SDL_BUTTON_RIGHT)
			return false;
		if (ev.type == "mousebuttondown" && ev.button == SDL_BUTTON_RIGHT && this.modelPreviewEnabled)
			this.rotationOrigin = Engine.GetTerrainAtScreenPoint(ev.x, ev.y);
		if (ev.type == "mousebuttonup" || ev.button != SDL_BUTTON_LEFT || this.rotationOrigin)
			return true;

		if (this.removing)
		{
			this.removeAt(Engine.PickEntityAtPoint(ev.x, ev.y), Engine.GetTerrainAtScreenPoint(ev.x, ev.y));
			return true;
		}

		const template = this.variant.list_data[this.variant.selected];
		if (!template)
			return true;

		this.cancelPaint();
		const { x, z } = Engine.GetTerrainAtScreenPoint(ev.x, ev.y);
		this.brushButtonDown = true;
		if (this.burstMode.checked)
		{
			this.strokeCounts = new Map();
			this.paint(template, { x, z });
			this.scheduleStationaryPaint(template, { x, z });
		}
		else if (this.place(template, x, z))
		{
			this.longPress = { template, x, z, "angle": this.angle, "started": Date.now() };
			this.stationaryPaintTimer = setTimeout(() => this.completeLongPress(), 3000);
		}
		return true;
	}

	cancelPaint()
	{
		clearTimeout(this.stationaryPaintTimer);
		this.brushButtonDown = false;
		this.brush = undefined;
		this.strokeCounts = undefined;
		this.longPress = undefined;
	}

	completeLongPress()
	{
		const press = this.longPress;
		if (!press)
			return;

		this.longPress = undefined;
		for (let i = 0; i < 99; ++i)
			this.place(press.template, press.x, press.z, press.angle);
	}

	updateBrush(ev, overGui)
	{
		// A release over a panel may never reach handleInput.
		if (ev.type == "mousebuttonup" && ev.button == SDL_BUTTON_LEFT)
		{
			if (this.longPress && Date.now() - this.longPress.started >= 3000)
				this.completeLongPress();
			this.cancelPaint();
		}
		if (ev.type == "mousebuttonup" && ev.button == SDL_BUTTON_RIGHT)
			this.rotationOrigin = undefined;
		if (this.rotationOrigin && ev.type == "mousemotion")
		{
			const point = Engine.GetTerrainAtScreenPoint(ev.x, ev.y);
			const dx = point.x - this.rotationOrigin.x;
			const dz = point.z - this.rotationOrigin.z;
			if (Math.hypot(dx, dz) >= 1)
			{
				this.angle = Math.atan2(dx, dz);
				this.refreshPanelModel();
			}
			return;
		}

		if (!this.burstMode.checked || !this.brushButtonDown)
			return;

		const template = this.variant.list_data[this.variant.selected];
		if (this.removing || overGui || !template)
		{
			clearTimeout(this.stationaryPaintTimer);
			this.brush = undefined;
			return;
		}

		if (ev.type == "mousemotion")
		{
			const point = Engine.GetTerrainAtScreenPoint(ev.x, ev.y);
			this.paint(template, point);
			this.scheduleStationaryPaint(template, point);
		}
	}

	scheduleStationaryPaint(template, point)
	{
		clearTimeout(this.stationaryPaintTimer);
		if (this.strokeCounts.get(point.x + "," + point.z) >= 100)
			return;

		this.stationaryPaintTimer = setTimeout(() => {
			if (!this.active || !this.brushButtonDown)
				return;

			this.place(template, point.x, point.z);
			this.scheduleStationaryPaint(template, point);
		}, 100);
	}

	paint(template, point)
	{
		if (this.brush?.template != template)
		{
			const { footprint } = Engine.GuiInterfaceCall("GetTemplateData", { "templateName": template, "player": 0 }) || {};
			const baseSpacing = Math.max(6, footprint?.square?.width || 0, footprint?.square?.depth || 0,
				2 * (footprint?.circle?.radius || 0));
			const spacing = baseSpacing * this.spacing.value / 100;
			this.brush = { template, point, spacing, "remaining": spacing };
			this.place(template, point.x, point.z);
			return;
		}

		const brush = this.brush;
		const dx = point.x - brush.point.x;
		const dz = point.z - brush.point.z;
		const length = Math.hypot(dx, dz);
		if (!length)
			return;

		// Keep spacing along the stroke even when mouse events arrive far apart.
		for (; brush.remaining <= length; brush.remaining += brush.spacing)
		{
			const fraction = brush.remaining / length;
			this.place(template, brush.point.x + fraction * dx, brush.point.z + fraction * dz);
		}
		brush.remaining -= length;
		brush.point = point;
	}

	place(template, x, z, angle = this.angle)
	{
		const key = x + "," + z;
		const copies = this.strokeCounts?.get(key) || 0;
		if (copies >= 100)
			return false;

		const preview = Engine.GuiInterfaceCall("AddGaiaPreview", { template, x, z, angle });
		if (!preview)
			return false;
		this.strokeCounts?.set(key, copies + 1);

		const placement = { template, x, z, angle, preview };
		this.placements.push(placement);
		this.history.push({ "placed": placement });
		this.undoButton.enabled = true;
		return true;
	}

	setRemoving(removing)
	{
		this.removing = removing;
		this.cancelPaint();
		this.search.enabled = !removing;
		this.burstMode.enabled = !removing;
		this.spacing.enabled = !removing && this.burstMode.checked;
		this.updateVariants();
		this.modeButton.caption = removing ? translate("Place") : translate("Remove");
		this.updateInstructions();
	}

	removeAt(picked, { x, z })
	{
		const entity = Engine.GuiInterfaceCall("FindGaiaRemovalTarget", { "entity": picked, x, z });
		if (entity && !this.removals.has(entity))
		{
			this.removals.add(entity);
			this.history.push({ "removed": entity });
			Engine.GuiInterfaceCall("MarkGaiaRemoval", { entity, "marked": true });
		}
		else
		{
			// Placement previews are local and cannot be picked as normal entities.
			const index = this.placements.findLastIndex(point => Math.hypot(point.x - x, point.z - z) <= 4);
			if (index == -1)
				return;
			const [placement] = this.placements.splice(index, 1);
			this.history.push({ "erased": placement, index });
			Engine.GuiInterfaceCall("ClearGaiaPreviews", [placement.preview]);
		}
		this.undoButton.enabled = true;
	}

	undo()
	{
		const edit = this.history.pop();
		if (edit?.placed)
		{
			const index = this.placements.indexOf(edit.placed);
			if (index != -1)
			{
				this.placements.splice(index, 1);
				Engine.GuiInterfaceCall("ClearGaiaPreviews", [edit.placed.preview]);
			}
		}
		else if (edit?.removed)
		{
			this.removals.delete(edit.removed);
			Engine.GuiInterfaceCall("MarkGaiaRemoval", { "entity": edit.removed, "marked": false });
		}
		else if (edit?.erased)
		{
			const { template, x, z, angle } = edit.erased;
			edit.erased.preview = Engine.GuiInterfaceCall("AddGaiaPreview", { template, x, z, angle });
			if (edit.erased.preview)
				this.placements.splice(edit.index, 0, edit.erased);
		}
		this.undoButton.enabled = !!this.history.length;
	}
}
