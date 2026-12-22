import {scenariosIndex} from "Leaf.lspkg/Scenarios/decorator/ScenarioIndexDecorator"
import {ScenarioMetadata} from "Leaf.lspkg/Scenarios/scenario/ScenarioMetadata"
import {DemoScenario} from "./DemoScenario"
import {InjectedLogsSiteScenario} from "./InjectedLogsSiteScenario"
import {NextSiteIsSafeScenario} from "./NextSiteIsSafeScenario"
import {PickSiteScenario} from "./PickSiteScenario"
import {PlaceShowsGridScenario} from "./PlaceShowsGridScenario"
import {ReachButtonsScenario} from "./ReachButtonsScenario"
import {ReachSitesScenario} from "./ReachSitesScenario"
import {ThighsAndWeekMapScenario} from "./ThighsAndWeekMapScenario"
import {TimedCardsScenario} from "./TimedCardsScenario"

@component
export class LeafIndex extends BaseScriptComponent {
  @scenariosIndex
  static scenarios: ScenarioMetadata[] = [
    {id: "c1_place_shows_grid", typename: PlaceShowsGridScenario.getTypeName()},
    {id: "c2_next_site_is_safe", typename: NextSiteIsSafeScenario.getTypeName()},
    {id: "c3_injected_logs_site", typename: InjectedLogsSiteScenario.getTypeName()},
    {id: "c4_pick_site", typename: PickSiteScenario.getTypeName()},
    {id: "c5_thighs_and_week_map", typename: ThighsAndWeekMapScenario.getTypeName()},
    {id: "extra_timed_cards", typename: TimedCardsScenario.getTypeName()},
    {id: "extra_reach_buttons", typename: ReachButtonsScenario.getTypeName()},
    {id: "extra_reach_sites", typename: ReachSitesScenario.getTypeName()},
    {id: "demo", typename: DemoScenario.getTypeName()}
  ]
}
