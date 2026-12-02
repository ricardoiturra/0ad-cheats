// Little helper functions to make applying technology and auras more convenient

function ApplyValueModificationsToEntity(tech_type, current_value, entity)
{
	let value = current_value;

	// entity can be an owned entity or a player entity.
	const cmpModifiersManager = Engine.QueryInterface(SYSTEM_ENTITY, IID_ModifiersManager);
	if (cmpModifiersManager)
		value = cmpModifiersManager.ApplyModifiers(tech_type, current_value, entity);

	if (tech_type == "Vision/Range" && Engine.QueryInterface(entity, IID_Health)?.cheatRange > 1)
		return Math.min(value, GetWholeMapRange());

	if (tech_type == "UnitMotion/Acceleration" && Engine.QueryInterface(entity, IID_Health)?.cheatMovementSpeed > 1)
		// Native motion stores acceleration as a signed 15.16 fixed-point number.
		return Math.min(value, 32767);

	return value;
}

function ApplyValueModificationsToTemplate(tech_type, current_value, playerID, template)
{
	let value = current_value;
	const cmpModifiersManager = Engine.QueryInterface(SYSTEM_ENTITY, IID_ModifiersManager);
	if (cmpModifiersManager)
		value = cmpModifiersManager.ApplyTemplateModifiers(tech_type, current_value, template, playerID);
	return value;
}

Engine.RegisterGlobal("ApplyValueModificationsToEntity", ApplyValueModificationsToEntity);
Engine.RegisterGlobal("ApplyValueModificationsToTemplate", ApplyValueModificationsToTemplate);
