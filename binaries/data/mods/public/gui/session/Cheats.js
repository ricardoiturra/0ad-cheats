/**
 * The purpose of this class is to run a given user input against the cheats database on request
 * and perform that cheat if an according cheat was found.
 */
class Cheats
{
	constructor()
	{
		this.cheats = {};
		for (const fileName of Engine.ListDirectoryFiles(this.Directory, "*.json", false))
		{
			const cheat = Engine.ReadJSONFile(fileName);
			if (this.cheats[cheat.Name])
				warn("Cheat name '" + cheat.Name + "' is already present");
			else
				this.cheats[cheat.Name] = cheat.Data;
		}
	}

	/**
	 * Reads userinput from the chat and sends a simulation command in case it is a known cheat.
	 * @returns {boolean} - True if a cheat was executed.
	 */
	executeCheat(text)
	{
		const command = text.trim().toLowerCase();
		if (command == "cheats")
		{
			this.showCheats();
			return true;
		}

		if (command == "gaia" && this.gaiaEditor?.active)
		{
			this.gaiaEditor.finish();
			return true;
		}

		const player = Engine.GetPlayerID();
		if (!controlsPlayer(player) ||
		    !g_InitAttributes.settings.CheatsEnabled)
			return false;

		if (command == "gaia" && !g_IsNetworked && !g_IsReplay)
		{
			this.gaiaEditor ??= new GaiaEditor();
			this.gaiaEditor.start();
			return true;
		}

		// Find the cheat code that is a prefix of the user input
		const cheatCode = Object.keys(this.cheats).find(code => text.indexOf(code) == 0);
		if (!cheatCode)
			return false;

		const cheat = this.cheats[cheatCode];

		let parameter = text.substr(cheatCode.length + 1);

		if (cheat.DefaultParameter && parameter === "")
			parameter = cheat.DefaultParameter;

		if (parameter !== "" && cheat.isNumeric)
		{
			parameter = +parameter;
			if (isNaN(parameter))
			{
				addChatMessage({
					"type": "message",
					"guid": -1,
					"player": player,
					"text": this.NoNumericMessage,
					"translate": true,
					"translateParameters": [],
					"parameters": {}
				});
				return false;
			}
		}

		Engine.PostNetworkCommand({
			"type": "cheat",
			"action": cheat.Action,
			"text": cheat.Type,
			"player": Engine.GetPlayerID(),
			"parameter": parameter,
			"templates": cheat.Templates,
			"selected": g_Selection.toList()
		});

		return true;
	}

	showCheats()
	{
		const names = new Set([...Object.keys(this.cheats), "cheats"]);
		if (!g_IsNetworked && !g_IsReplay)
			names.add("gaia");

		const descriptions = {
			"devil": translate("Select a unit or hero to make a lethal archer with 10,000 health and base range 50."),
			"gaia": translate("Pause to search, preview, place or remove objects. The selected model appears on grass in the panel. Show on terrain to rotate with right-drag or + and −. Click for one copy or hold for three seconds for 100 overlapping copies. Enable Burst mode to paint continuously."),
			"ghandi": translate("Use ghandi on or ghandi off to toggle healing on Saitama."),
			"god": translate("Select a unit or hero to make an archer who has 10,000 health and heals your units and allies within base range 50."),
			"kamikaze": translate("Select your building to launch three birds toward its rally flag, one every three game seconds. Without a rally flag, one bird destroys the selected building and everything within 50. Each flagged impact removes 33% of nearby buildings’ maximum health and 25% of nearby units’ maximum health and briefly set the area on fire."),
			"inmortal": translate("Toggle immunity for selected units or buildings. Their health displays ∞ while immune."),
			"saitama": translate("Select a unit or hero to make a lethal archer with 10,000 health and base range 50. Click a target for one shot, Ctrl + left-click to sweep similar targets, or Ctrl + right-drag for a volley."),
			"range": translate("Use range 1 through range 1000 to change attack, healing and vision range for selected units or buildings."),
			"repair crew": translate("Select foot units to repair nearby buildings. Range is 30 for workers and builders, 50 for other foot units, and 100 for Saitama."),
			"speed": translate("Use speed 1 through speed 1000 to change movement, gathering, construction, repair and attack speed for selected units and set them to passive."),
			"storage": translate("Use storage 1 through storage 1000 to change the carrying capacity of selected gatherers and set them to passive.")
		};
		const sorted = [...names].sort();
		const help = sorted.filter(name => descriptions[name])
			.map(name => escapeText(name) + " — " + escapeText(descriptions[name]))
			.join("\n");
		const list = sorted.filter(name => !descriptions[name]).map(escapeText).join("  •  ");
		const contents = help + "\n\n" + list;
		const message = g_InitAttributes.settings.CheatsEnabled ? contents :
			translate("Cheats are disabled for this match.") + "\n\n" + contents;
		messageBox(700, 460, message, translate("Cheat Codes"));
	}
}

Cheats.prototype.Directory = "simulation/data/cheats/";

Cheats.prototype.NoNumericMessage =
	markForTranslation("This cheat requires a numeric parameter.");
