import * as filters from "simulation/ai/common-api/filters.js";

const ent = (cls, owner) => ({
	"hasClass": c => c == cls,
	"owner": () => owner,
	"templateName": () => "template_" + cls
});

export default function()
{
	const soldier = ent("Soldier", 1);
	const tree = ent("Tree", 0);

	TS_ASSERT(filters.byClass("Soldier").func(soldier));
	TS_ASSERT(!filters.byClass("Soldier").func(tree));
	TS_ASSERT(filters.byType("template_Tree").func(tree));

	TS_ASSERT(filters.byOwner(1).func(soldier));
	TS_ASSERT(filters.byNotOwner(1).func(tree));
	TS_ASSERT_UNEVAL_EQUALS(filters.byOwner(1).dynamicProperties, ["owner"]);

	const both = filters.and(filters.byClass("Soldier"), filters.byOwner(1));
	TS_ASSERT(both.func(soldier));
	TS_ASSERT(!both.func(tree));
	TS_ASSERT_UNEVAL_EQUALS(both.dynamicProperties, ["owner"]);

	const either = filters.or(filters.byClass("Tree"), filters.byOwner(1));
	TS_ASSERT(either.func(soldier) && either.func(tree));

	TS_ASSERT(!filters.not(filters.byClass("Soldier")).func(soldier));
}
