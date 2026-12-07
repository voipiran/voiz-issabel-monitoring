
<style type="text/css">
{literal}
#controlPanelApplication .pbxpanel { position: relative; }

#controlPanelApplication .containerAll {
  --panel-heading: #285447;
  --panel-border: #c6d4d7;
  --panel-ink: #263d47;
  --panel-muted: #526975;
  --panel-surface: #f1f5f5;
  background: #f8faf9;
}

#controlPanelApplication .pbxpanel {
  border-color: var(--panel-border);
  background: var(--panel-surface);
  box-shadow: 0 2px 6px rgba(38, 61, 71, 0.1);
}

#controlPanelApplication .operator-title-container,
#controlPanelApplication .right-container .pbxpanel > dt {
  border: 1px solid var(--panel-heading);
  border-radius: 6px;
  background: var(--panel-heading);
  color: #fff;
}

#controlPanelApplication .ExtensionStyle.pbxactive,
#controlPanelApplication .TrunkStyle.pbxactive {
  border-color: #93bea7;
  background: #e8f4ec;
}

#controlPanelApplication .TrunkStyle {
  height: auto;
  min-height: 58px;
  vertical-align: top;
  color: var(--panel-ink);
}

#controlPanelApplication .trunk-card-content {
  display: grid;
  grid-template-columns: 16px minmax(0, 1fr) 22px;
  align-items: start;
  gap: 6px;
}

#controlPanelApplication .trunk-title {
  display: block;
  overflow: hidden;
  font-weight: 700;
  text-overflow: ellipsis;
  white-space: nowrap;
}

#controlPanelApplication .trunk-icon,
#controlPanelApplication .trunk-info-icon {
  display: block;
  object-fit: contain;
}

#controlPanelApplication .trunk-icon {
  width: 22px;
  height: 22px;
}

#controlPanelApplication .trunk-info-icon {
  width: 16px;
  height: 16px;
  opacity: 0.8;
}

#controlPanelApplication .trunk-card-content > a:focus-visible > div {
  display: block;
}

#controlPanelApplication .trunk-call {
  display: flex;
  gap: 5px;
  direction: ltr !important;
  color: var(--panel-muted);
  font-size: 12px;
  line-height: 16px;
}

#controlPanelApplication .extension-groups .pbxpanel + .pbxpanel {
  margin-block-start: 10px;
}
#controlPanelApplication .extension-groups dd {
  margin: 0;
}
#controlPanelApplication .extension-groups .sortablepanelview {
  min-height: 22px;
}
#controlPanelApplication .area-heading {
  gap: 6px;
  min-height: 30px;
}
#controlPanelApplication .area-heading :is(.area-count, .paneledittitle) {
  float: none;
  margin: 0;
  padding: 2px 6px;
  border-radius: 4px;
  background: rgba(255,255,255,0.15);
  color: #fff;
  font-size: 11px;
}
#controlPanelApplication .area-heading .paneledittitle {
  margin-inline-start: auto;
}

#controlPanelApplication .dashboard-status {
  display: block;
  width: 100%;
  box-sizing: border-box;
  padding: 10px 12px 14px;
}

#controlPanelApplication .dashboard-connection {
  display: flex;
  align-items: center;
  gap: 7px;
  margin-bottom: 8px;
  color: var(--panel-muted);
  font-size: 12px;
  font-weight: 600;
}

#controlPanelApplication .dashboard-connection-state {
  display: inline-flex;
  align-items: center;
  gap: 7px;
}

#controlPanelApplication .connection-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: #a26b29;
}

#controlPanelApplication .connection-online {
  background: #337454;
}

#controlPanelApplication .dashboard-summary {
  display: flex;
  flex-flow: row wrap;
  justify-content: center;
  align-items: stretch;
  width: 100%;
  gap: 12px;
}

#controlPanelApplication .dashboard-stat {
  --stat-ink: var(--panel-ink);
  position: relative;
  box-sizing: border-box;
  flex: 1 1 144px;
  min-width: 0;
  max-width: 224px;
  display: grid;
  gap: 3px;
  align-content: center;
  min-height: 60px;
  padding: 8px 38px 8px 12px;
  padding-inline: 12px 38px;
  border: 1px solid var(--panel-border);
  border-radius: 8px;
  background: #fff;
}

#controlPanelApplication .dashboard-stat strong {
  color: var(--stat-ink);
  font-size: 24px;
  line-height: 1.15;
  font-variant-numeric: tabular-nums;
}

#controlPanelApplication .dashboard-stat > .dashboard-stat-icon {
  position: absolute;
  inset-block-start: 10px;
  inset-inline-end: 10px;
  display: grid;
  place-items: center;
  width: 23px;
  height: 23px;
  border-radius: 6px;
  background: #edf3f2;
  color: var(--stat-ink);
  font-size: 13px;
}

#controlPanelApplication .dashboard-stat span {
  color: var(--panel-muted);
  font-size: 12px;
}

#controlPanelApplication .summary-online { --stat-ink: #2b684b; }
#controlPanelApplication .summary-on-call { --stat-ink: #a13432; }
#controlPanelApplication .summary-waiting { --stat-ink: #825221; }



#controlPanelApplication .ExtensionStyle .extension-call-lines {
  position: absolute;
  top: 25px;
  left: 12px;
  right: 82px;
  display: flex;
  gap: 5px;
  direction: ltr !important;
}

#controlPanelApplication .ExtensionStyle .extension-call-icons {
  display: flex;
  flex: 0 0 16px;
  flex-direction: column;
}

#controlPanelApplication .ExtensionStyle .extension-call-icons img {
  display: block;
  flex: 0 0 16px;
  width: 14px;
  height: 16px;
  opacity: 0.8;
  object-fit: contain;
}

#controlPanelApplication .ExtensionStyle .extension-call-details {
  flex: 1;
  min-width: 0;
  max-height: 32px;
  overflow: hidden;
  color: #244b68;
  font-size: 12px;
}

#controlPanelApplication .ExtensionStyle .extension-call-details .monitor {
  display: flex;
  gap: 5px;
  direction: ltr !important;
  text-align: left !important;
  line-height: 16px;
}

#controlPanelApplication .ExtensionStyle:is(.pbx-in-call, :has(.phone-icon img[src$="/icon_upPhone.png"])) {
  background: #fff3f2;
  border-color: #c73d3a;
  box-shadow: inset 0 0 0 1px #c73d3a;
}

#controlPanelApplication .ExtensionStyle .phone-icon {
  display: flex;
  align-items: center;
  min-height: 36px;
}

#controlPanelApplication .ExtensionStyle .phone-icon > img {
  box-sizing: border-box;
  width: 28px;
  height: 28px;
  padding: 0;
  object-fit: contain;
}

#controlPanelApplication .ExtensionStyle .extension-info-icon {
  width: 16px;
  height: 16px;
  opacity: 0.8;
  object-fit: contain;
}

#controlPanelApplication .ExtensionStyle .mail-icon > a > img {
  box-sizing: border-box;
  width: 18px;
  height: 14px;
  padding: 0;
  object-fit: contain;
}

#controlPanelApplication .extension-caller-id {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  color: #233e55;
  font-weight: 600;
}

#controlPanelApplication .extension-timer {
  flex: 0 0 auto;
  color: #425f73;
  font-variant-numeric: tabular-nums;
}

#controlPanelApplication .right-container .pbxpanel > dd {
  margin-inline: 0;
}

#controlPanelApplication .QueueView-large {
  display: block;
  box-sizing: border-box;
  width: 100%;
  min-width: 0;
  margin-inline: 0;
  background: #fff;
  border-color: #bdcdd5;
}

#controlPanelApplication .queue-card {
  overflow: hidden;
  white-space: normal;
  border-radius: 8px;
  background: #fff;
}

#controlPanelApplication .queue-card-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 8px 12px;
  background: var(--panel-heading);
  color: #fff;
}

#controlPanelApplication .queue-card-title {
  flex: 1;
  min-width: 0;
  overflow-wrap: anywhere;
  font-weight: 700;
}

#controlPanelApplication .queue-reset {
  box-sizing: border-box;
  flex: 0 0 32px;
  height: 26px;
  padding: 0;
  border: 1px solid rgba(255, 255, 255, 0.6);
  border-radius: 5px;
  background: transparent;
  color: inherit;
  cursor: pointer;
}

#controlPanelApplication .queue-reset:hover,
#controlPanelApplication .queue-reset:focus-visible {
  background: rgba(255, 255, 255, 0.2);
}

#controlPanelApplication .queue-metrics {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(78px, 1fr));
  gap: 6px;
  padding: 8px;
  background: #f3f7f6;
}

#controlPanelApplication .queue-metric {
  display: grid;
  justify-items: center;
  gap: 2px;
  padding: 5px;
  border-radius: 6px;
  background: #fff;
  color: #415765;
  font-size: 11px;
}

#controlPanelApplication .queue-metric strong {
  color: #245838;
  font-size: 18px;
  font-variant-numeric: tabular-nums;
}

#controlPanelApplication [data-queue-stat="abandoned"] {
  color: #a13432;
}

#controlPanelApplication .queue-card-body {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(110px, 1fr));
  gap: 8px;
  padding: 8px;
  max-height: 160px;
}

#controlPanelApplication .queue-card-body .Queue-Agents,
#controlPanelApplication .queue-waiting {
  min-width: 0;
  padding: 5px 7px;
  border-radius: 6px;
  background: #f5f8fa;
  overflow-wrap: anywhere;
}

#controlPanelApplication .queue-waiting-heading {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 6px;
  font-weight: 700;
}

#controlPanelApplication .queue-waiting-count {
  min-width: 18px;
  padding: 2px 6px;
  border-radius: 5px;
  background: #e4edf1;
  color: #304b5a;
  text-align: center;
}

#controlPanelApplication .queue-waiting-active {
  background: #ffedc8;
  color: #773900;
}

#controlPanelApplication .queue-waiting-caller,
#controlPanelApplication .queue-waiting-empty {
  padding-block: 4px;
  font-size: 12px;
}

#controlPanelApplication .queue-waiting-empty {
  color: #4b606c;
}

#controlPanelApplication .pbxpanel > .panel-fullscreen,
#controlPanelApplication .pbxpanel > .panel-compact {
  position: absolute;
  inset-block-start: 8px;
  inset-inline-end: 10px;
  z-index: 3;
  width: 24px;
  height: 24px;
  display: grid;
  place-items: center;
  padding: 0;
  border: 1px solid rgba(255, 255, 255, 0.45);
  border-radius: 4px;
  background: rgba(0, 0, 0, 0.15);
  color: #fff;
  text-align: center;
  cursor: pointer;
}

#controlPanelApplication .pbxpanel > .panel-fullscreen:hover,
#controlPanelApplication .pbxpanel > .panel-fullscreen:focus-visible,
#controlPanelApplication .pbxpanel > .panel-compact:hover,
#controlPanelApplication .pbxpanel > .panel-compact:focus-visible {
  background: rgba(0, 0, 0, 0.35);
}

#controlPanelApplication .pbxpanel > .panel-fullscreen + dt {
  padding-inline-end: 36px;
}

#controlPanelApplication .extension-card-label {
  float: left;
  width: 115px;
  height: 100%;
  padding-left: 4px;
  text-align: left;
}

#controlPanelApplication .extension-card-heading {
  float: left;
  text-align: left;
  font-weight: bold;
  white-space: nowrap;
  line-height: 1.4;
}

#controlPanelApplication .pbxpanel > .panel-compact {
  inset-inline-end: 39px;
}

#controlPanelApplication .pbxpanel > .panel-compact[aria-pressed="true"] {
  background: #fff;
  color: #285447;
}

#controlPanelApplication .pbxpanel > .panel-compact ~ dt {
  padding-inline-end: 66px;
}

#controlPanelApplication .extension-compact-name,
#controlPanelApplication .queue-compact-count {
  display: none;
}

#controlPanelApplication .panel-is-compact .sortablepanelview,
#controlPanelApplication .panel-is-compact .queue-cards {
  box-sizing: border-box;
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(min(100%, 150px), 1fr));
  align-content: start;
  align-items: stretch;
  gap: 10px;
  padding: 3px;
}

#controlPanelApplication .panel-is-compact .queue-cards {
  grid-template-columns: repeat(auto-fill, minmax(min(100%, 176px), 1fr));
}

#controlPanelApplication .panel-is-compact .ExtensionStyle {
  box-sizing: border-box;
  display: block;
  width: auto;
  min-width: 0;
  height: auto;
  min-height: 36px;
  margin: 0;
  padding: 6px 8px;
  border-radius: 6px;
}

#controlPanelApplication .panel-is-compact .extension-card-label {
  float: none;
  width: auto;
  height: auto;
  padding: 0;
}

#controlPanelApplication .panel-is-compact .extension-card-heading {
  float: none;
  display: flex;
  align-items: center;
  gap: 5px;
  font-variant-numeric: tabular-nums;
}

#controlPanelApplication .panel-is-compact .extension-card-heading::before {
  content: "";
  flex: 0 0 6px;
  height: 6px;
  border-radius: 50%;
  background: #8596a0;
}

#controlPanelApplication .panel-is-compact .pbxactive .extension-card-heading::before {
  background: #337454;
}

#controlPanelApplication .panel-is-compact .ExtensionStyle:is(.pbx-in-call, :has(.phone-icon img[src$="/icon_upPhone.png"])) .extension-card-heading::before {
  background: #c73d3a;
}

#controlPanelApplication .panel-is-compact .extension-compact-name,
#controlPanelApplication .panel-is-compact .queue-name {
  display: block;
  min-width: 0;
  overflow: hidden;
  color: var(--panel-muted);
  font-size: 11px;
  font-weight: normal;
  text-overflow: ellipsis;
  white-space: nowrap;
}

#controlPanelApplication .panel-is-compact .extension-call-lines:has(.monitor) {
  position: static;
  display: block;
  margin-top: 2px;
}

#controlPanelApplication .panel-is-compact .extension-card-label > br,
#controlPanelApplication .panel-is-compact .extension-card-info,
#controlPanelApplication .panel-is-compact .extension-card-name,
#controlPanelApplication .panel-is-compact .extension-card-clear,
#controlPanelApplication .panel-is-compact .extension-call-lines,
#controlPanelApplication .panel-is-compact .extension-call-icons,
#controlPanelApplication .panel-is-compact .queue-label,
#controlPanelApplication .panel-is-compact .queue-name-separator,
#controlPanelApplication .panel-is-compact .queue-reset,
#controlPanelApplication .panel-is-compact .queue-card-body {
  display: none;
}

#controlPanelApplication .panel-is-compact .QueueView-large {
  box-sizing: border-box;
  width: auto;
  min-width: 0;
  margin: 0;
  padding: 0;
  border-radius: 6px;
}

#controlPanelApplication .panel-is-compact .queue-card {
  border-radius: 5px;
}

#controlPanelApplication .panel-is-compact .queue-card-header {
  min-height: 32px;
  padding: 4px 7px;
  background: #fff;
  color: #263d47;
}

#controlPanelApplication .panel-is-compact .queue-compact-count {
  display: inline-flex;
  font-size: 11px;
}

#controlPanelApplication .panel-is-compact .queue-metrics {
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 4px;
  padding: 4px;
}

#controlPanelApplication .panel-is-compact .queue-metric {
  gap: 0;
  padding: 2px;
  font-size: 10px;
  text-align: center;
}

#controlPanelApplication .panel-is-compact .queue-metric strong {
  font-size: 13px;
}

#controlPanelApplication .ExtensionStyle .extension-originate-handle {
  cursor: grab;
}

#controlPanelApplication .ExtensionStyle.extension-drop-target {
  outline: 2px solid #347a62;
  outline-offset: -2px;
}

img.extension-drag-preview {
  box-sizing: border-box;
  width: 28px;
  height: 28px;
  padding: 0;
  object-fit: contain;
  pointer-events: none;
}

#controlPanelApplication .panel-is-compact .extension-card-heading {
  padding-inline-end: 22px;
}

#controlPanelApplication .panel-is-compact .ExtensionStyle .phone-mail-container {
  position: absolute;
  inset-block-start: 4px;
  inset-inline-end: 5px;
  margin: 0 !important;
  padding: 0;
}

#controlPanelApplication .panel-is-compact .ExtensionStyle .phone-icon {
  min-height: 0;
  margin: 0;
}

#controlPanelApplication .panel-is-compact .ExtensionStyle .phone-icon > img {
  width: 18px;
  height: 18px;
}

#controlPanelApplication .panel-is-compact .ExtensionStyle .mail-icon {
  display: none;
}

#controlPanelApplication .dashboard-last-update {
  margin-inline-start: 5px;
  padding-inline-start: 9px;
  border-inline-start: 1px solid var(--panel-border);
  color: var(--panel-muted);
  font-weight: normal;
}

#controlPanelApplication .dashboard-last-update bdi,
#controlPanelApplication .queue-wait-duration,
#controlPanelApplication .queue-oldest-wait bdi {
  font-variant-numeric: tabular-nums;
}

#controlPanelApplication .extension-tools {
  display: flex;
  flex-wrap: wrap;
  gap: 7px;
  padding: 2px 4px 5px;
}

#controlPanelApplication .extension-tools input,
#controlPanelApplication .extension-tools select {
  box-sizing: border-box;
  min-height: 30px;
  padding: 3px 8px;
  border: 1px solid var(--panel-border);
  border-radius: 6px;
  background: #fff;
  color: var(--panel-ink);
  font-size: 12px;
}

#controlPanelApplication .extension-tools input {
  flex: 0 1 235px;
  width: 100%;
  min-width: 0;
}

#controlPanelApplication .ExtensionStyle.extension-filtered-out,
#controlPanelApplication .extension-no-results {
  display: none;
}

#controlPanelApplication .Extensions-List:has(.ExtensionStyle):not(:has(.ExtensionStyle:not(.extension-filtered-out))) .extension-no-results {
  display: block;
  padding: 9px;
  color: var(--panel-muted);
  font-size: 12px;
}

#controlPanelApplication .queue-waiting-caller {
  display: flex;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 2px 5px;
}

#controlPanelApplication .queue-wait-duration {
  color: var(--panel-muted);
}

#controlPanelApplication .queue-oldest-wait {
  display: block;
  margin-top: 2px;
  font-size: 11px;
  font-weight: normal;
}

#controlPanelApplication .QueueView-large.queue-longest-wait {
  border-color: #b6823f;
  box-shadow: inset 0 0 0 1px #b6823f;
}

#controlPanelApplication .queue-longest-wait .queue-oldest-wait {
  width: fit-content;
  padding-inline: 5px;
  border-radius: 4px;
  background: #fff0d4;
  color: #734712;
}

#controlPanelApplication .pbxpanel:fullscreen {
  box-sizing: border-box;
  min-width: 0 !important;
  min-height: 0 !important;
  margin: 0;
  overflow: auto;
  resize: none;
  border-radius: 0;
}

#controlPanelApplication .pbxpanel:fullscreen > .Extensions-List {
  max-height: none;
  overflow: visible;
}

#controlPanelApplication .pbxpanel:fullscreen > .ui-resizable-handle {
  display: none !important;
}
{/literal}
</style>

<div id="controlPanelApplication" lang="en" dir="ltr">

<style type="text/css">
    @font-face { ... }

    /* ←←← فقط این خط جدید */
    .extensionView * { -webkit-font-smoothing: antialiased; -moz-osx-font-smoothing: grayscale; }

    #controlPanelApplication * {
        font-family: 'IRANSans', Tahoma, sans-serif;
    }
</style>

<script type="text/x-handlebars" data-template-name="desktop">
    <div class="containerAll">
        <div class="statusbar dashboard-status">
            {literal}
            <div class="dashboard-status-top">
            <div class="dashboard-connection">
                <span class="dashboard-connection-state" role="status">
                {{#if connected}}
                    <span class="connection-dot connection-online" aria-hidden="true"></span>
                    Connected
                {{else}}
                    <span class="connection-dot" aria-hidden="true"></span>
                    Waiting for connection
                {{/if}}
                </span>
                {{#if lastSuccessfulUpdate}}
                    <span class="dashboard-last-update">Last successful update <bdi dir="ltr">{{lastSuccessfulUpdate}}</bdi></span>
                {{/if}}
            </div>
            <a class="dashboard-language-switch" href="index.php?menu=control_panel&amp;panel_language=fa" lang="fa" dir="rtl">فارسی</a>
            </div>
            <div class="dashboard-summary">
                <div class="dashboard-stat">
                    <i class="fa fa-th-large dashboard-stat-icon" aria-hidden="true"></i>
                    <strong>{{#if summaryReady}}{{summaryTotal}}{{else}}–{{/if}}</strong>
                    <span>Total extensions</span>
                </div>
                <div class="dashboard-stat summary-online">
                    <i class="fa fa-check-circle dashboard-stat-icon" aria-hidden="true"></i>
                    <strong>{{#if summaryReady}}{{summaryOnline}}{{else}}–{{/if}}</strong>
                    <span>Online extensions</span>
                </div>
                <div class="dashboard-stat">
                    <i class="fa fa-minus-circle dashboard-stat-icon" aria-hidden="true"></i>
                    <strong>{{#if summaryReady}}{{summaryOffline}}{{else}}–{{/if}}</strong>
                    <span>Offline extensions</span>
                </div>
                <div class="dashboard-stat summary-on-call">
                    <i class="fa fa-phone dashboard-stat-icon" aria-hidden="true"></i>
                    <strong>{{#if summaryReady}}{{summaryOnCall}}{{else}}–{{/if}}</strong>
                    <span>Extensions on call</span>
                </div>
                <div class="dashboard-stat summary-waiting">
                    <i class="fa fa-clock-o dashboard-stat-icon" aria-hidden="true"></i>
                    <strong>{{#if summaryReady}}{{summaryWaiting}}{{else}}–{{/if}}</strong>
                    <span>Callers waiting</span>
                </div>
            </div>
            {/literal}
        </div>
<div class="left-container" id="left-container">
        {literal}{{#view App.BaseSortableView }}{/literal}
        {* La lista de las extensiones no asignadas a alguna de las áreas *}
        {literal}
            {{#view App.PBXPanelView controllerBinding="extensions" }}
                <button type="button" class="panel-compact" title="Compact view" aria-label="Compact view" aria-pressed="false"><i class="fa fa-th" aria-hidden="true"></i></button>
                <button type="button" class="panel-fullscreen" title="Toggle panel fullscreen" aria-label="Toggle panel fullscreen"><i class="fa fa-expand" aria-hidden="true"></i></button>
              <dt class="operator-title-container" id="operator-title-container">
               <i class="fa fa-phone" style="font-size:20px; padding-right:5px;"></i> {/literal}{$AREA_DESCR_EXTENSION}{literal}

              </dt>
                <div class="extension-tools">
                    <input type="search" class="extension-search" aria-label="Search by number or name" placeholder="Search by number or name" autocomplete="off">
                    <select class="extension-status-filter" aria-label="Extension status filter">
                        <option value="all">All extensions</option>
                        <option value="online">Online</option>
                        <option value="on-call">On a call</option>
                    </select>
                </div>
                 <div class="Extensions-List" id="Extensions-List">
                    {{#if finishedloading}}
                        {{#view App.SortablePanelView }}
                            {{#each }}
                                  {{view App.ExtensionView}}
                            {{else}}
                                <br/>
                            {{/each}}
                        {{/view}}
                        <div class="extension-no-results" role="status">No extensions match your search.</div>
                    {{else}}
                <img class="icon" src="modules/{/literal}{$module_name}{literal}/images/loading.gif"/>
                {{/if}}
                </div>
            {{/view}}
        {/literal}
        {literal}{{/view}}{/literal}{* App.BaseSortableView *}
                {literal}{{#view App.FAQView class="extension-groups"}}{/literal}
        {literal}{{#view App.BaseSortableView }}{/literal}
        {* La lista de las extensiones asignadas al área 1 *}
            {literal}
                {{#view App.PBXPanelView controllerBinding="area1" }}
                    {{view App.EditableTitleView class="operator-title-container area-heading"}}
                    <dd>
                    <div class="Extensions-List" id="Extensions-List">
                        {{#if finishedloading}}
                            {{#view App.SortablePanelView }}
                                {{#each }}
                                    {{view App.ExtensionView}}
                                {{else}}
                                    <br/>
                                {{/each}}
                                {{/view}}
                            {{else}}
                            <img class="icon" src="modules/{/literal}{$module_name}{literal}/images/loading.gif"/>
                        {{/if}}
                    </div>
                    </dd>
                {{/view}}
            {/literal}
        {* La lista de las extensiones asignadas al área 2 *}
                {literal}
                {{#view App.PBXPanelView controllerBinding="area2" }}
                    {{view App.EditableTitleView class="operator-title-container area-heading"}}
                    <dd>
                    <div class="Extensions-List" id="Extensions-List">
                        {{#if finishedloading}}
                            {{#view App.SortablePanelView }}
                                {{#each }}
                                    {{view App.ExtensionView}}
                                {{else}}
                                    <br/>
                                {{/each}}
                                {{/view}}
                            {{else}}
                            <img class="icon" src="modules/{/literal}{$module_name}{literal}/images/loading.gif"/>
                        {{/if}}
                    </div>
                    </dd>
                {{/view}}
            {/literal}

			        {* La lista de las extensiones asignadas al área 3 *}
                {literal}
                {{#view App.PBXPanelView controllerBinding="area3" }}
                    {{view App.EditableTitleView class="operator-title-container area-heading"}}
                    <dd>
                    <div class="Extensions-List" id="Extensions-List">
                        {{#if finishedloading}}
                            {{#view App.SortablePanelView }}
                                {{#each }}
                                    {{view App.ExtensionView}}
                                {{else}}
                                    <br/>
                                {{/each}}
                                {{/view}}
                            {{else}}
                            <img class="icon" src="modules/{/literal}{$module_name}{literal}/images/loading.gif"/>
                        {{/if}}
                    </div>
                    </dd>
                {{/view}}
            {/literal}

        {literal}{{/view }}{/literal} {* App.BaseSortableView *}
        {literal}{{/view}}{/literal} {* App.FAQView *}

        </div>

        <div class="right-container">
        {literal}{{#view App.FAQView }}{/literal}
        {literal}{{#view App.BaseSortableView }}{/literal}

        {* La lista de las colas *}
            {literal}
                {{#view App.PBXPanelView controllerBinding="queues" }}
                    <button type="button" class="panel-compact" title="Compact view" aria-label="Compact view" aria-pressed="false"><i class="fa fa-th" aria-hidden="true"></i></button>
                    <button type="button" class="panel-fullscreen" title="Toggle panel fullscreen" aria-label="Toggle panel fullscreen"><i class="fa fa-expand" aria-hidden="true"></i></button>
                    <dt>{{description}}</dt>
                    <dd>
                        {{#if finishedloading}}
                            <div class="queue-cards">
                                {{#each }}
                                    {{view App.QueueView class="QueueView-large"}}
                                {{else}}
                                    <br/>
                                {{/each}}
                            </div>
                    {{else}}
                        <img class="icon" src="modules/{/literal}{$module_name}{literal}/images/loading.gif"/>
                    {{/if}}
                    </dd>
                {{/view}}
            {/literal}<br>
        {* La lista de las conferencias *}
            {literal}
                {{#view App.PBXPanelView controllerBinding="conferences" }}
                    <button type="button" class="panel-fullscreen" title="Toggle panel fullscreen" aria-label="Toggle panel fullscreen"><i class="fa fa-expand" aria-hidden="true"></i></button>
                    <dt>{{description}}</dt>
                    <dd>
                        {{#if finishedloading}}
                            <div>
                                {{#each }}
                                    {{view App.ConferenceView class="ConferenceView-large"}}
                                {{else}}
                                    <br/>
                                {{/each}}
                            </div>
                    {{else}}
                        <img class="icon" src="modules/{/literal}{$module_name}{literal}/images/loading.gif"/>
                    {{/if}}
                    </dd>
                {{/view}}
            {/literal}<br>
        {* La lista de los parqueos *}
            {literal}
                {{#view App.PBXPanelView controllerBinding="parkinglots" }}
                    <button type="button" class="panel-fullscreen" title="Toggle panel fullscreen" aria-label="Toggle panel fullscreen"><i class="fa fa-expand" aria-hidden="true"></i></button>
                    <dt>{{description}}</dt>
                    <dd>
                        {{#if finishedloading}}
                            <div class="parkinglots-list">
                                {{#each }}
                                    {{view App.ParkinglotView class="ParkinglotView-large"}}
                                {{else}}
                                    <br/>
                                {{/each}}
                            </div>
                    {{else}}
                        <img class="icon" src="modules/{/literal}{$module_name}{literal}/images/loading.gif"/>
                    {{/if}}
                    </dd>
                {{/view}}
            {/literal}
         {literal}{{/view }}{/literal} {* App.BaseSortableView *}
         {literal}{{/view}}{/literal} {* App.FAQView *}
         </div>

        <div class="left-container">
        {literal}{{#view App.BaseSortableView }}{/literal}
        {* La lista de las troncales VoIP *}
        <div style="width:100%; float:left">
        {literal}
            {{#view App.PBXPanelView controllerBinding="iptrunks" }}
                <button type="button" class="panel-fullscreen" title="Toggle panel fullscreen" aria-label="Toggle panel fullscreen"><i class="fa fa-expand" aria-hidden="true"></i></button>
                <dt class="operator-title-container" id="operator-title-container";">
                    {/literal}{$AREA_DESCR_TRUNKSSIP}{literal}
                </dt>
                {{#if finishedloading}}
                    <div>
                        {{#each }}
                            {{view App.IPTrunkView class="TrunkStyle"}}
                        {{else}}
                            <br/>
                        {{/each}}
                    </div>
                {{else}}
                    <img class="icon" src="modules/{/literal}{$module_name}{literal}/images/loading.gif"/>
                {{/if}}
            {{/view}}
        {/literal}
        </div>
        {* La lista de las troncales DAHDI *}
        <div style="width:50%; float:left; display: none;">
        {literal}
            {{#view App.PBXPanelView controllerBinding="dahdi" }}
            <dt class="operator-title-container" id="operator-title-container";">
                {/literal}{$AREA_DESCR_TRUNKS}{literal}
              </dt>
                    {{#if finishedloading}}
                        <div>
                            {{#each }}
                                {{view App.DAHDISpanView class="TrunkStyle"}}
                            {{else}}
                                <br/>
                            {{/each}}
                        </div>
                    {{else}}
                <img class "icon" src="modules/{/literal}{$module_name}{literal}/images/loading.gif"/>
                {{/if}}
            {{/view}}
        {/literal}
        </div>
        {literal}{{/view}}{/literal}{* App.BaseSortableView *}
        </div>

    </div>
</script><!-- data-template-name="desktop" -->


  {* باکس های داخلی صف *}
<script type="text/x-handlebars" data-template-name="extension">
<div class="extension-card-info" style="float:left; border: black solid 0px; z-index:2;">
<a class="pbxtooltip" href="#">
     <img class="extension-info-icon" src="modules/{$module_name}/images/info.png" alt="" />
     <div>
     {literal}
     {{channel}} {{#if registered}} - ({{ip}}){{/if}}<br/>
            {{description}}<br/>
     {{#if active }}
     <ul>
         {{#each active}}
         <li>{{formatSince}}: {{remoteExten}}</li>
         {{/each}}
         </ul>
         {{/if}}
     {/literal}
     </div>
</a>
</div>
<div class="extension-card-label">
{literal}
<div class="extension-card-heading">
    <span style="color:#2c3e50;"><b>{{extension}}</b></span>
    {{#if view.truncatedDescription}}
        <span class="extension-card-name" style="margin-left:7px; color:#34495e;"><b>{{view.truncatedDescription}}</b></span>
    {{/if}}
    {{#if description}}<bdi class="extension-compact-name" dir="auto" {{bind-attr title=description}}>{{description}}</bdi>{{/if}}
</div><br/>

<div class="extension-call-lines">
    <div class="extension-call-icons" aria-hidden="true">
        <img src="modules/{/literal}{$module_name}{literal}/images/line.png" alt="" />
        <img src="modules/{/literal}{$module_name}{literal}/images/line.png" alt="" />
    </div>
    <div class="extension-call-details">
        {{#each active}}
            <div class="monitor" title="{{Channel}}"><bdi class="extension-caller-id" dir="ltr">{{#if remoteExten}}{{remoteExten}}{{else}}–{{/if}}</bdi> <bdi class="extension-timer" dir="ltr">{{formatSince}}</bdi></div>
        {{/each}}
    </div>
</div>
{/literal}
</div>
{literal}
<div class="phone-mail-container" style="float:right; margin-left:8px; overflow:hidden;">
  <div class="phone-icon" style="float:left;">
    {{view App.DraggablePhoneIconView iconBinding="view.extensionIcon" title="Drag this icon to the destination extension to place a call"}}
  </div>
  {{#if unreadMail }}
  <div class="mail-icon" style="float:left; margin-left:4px;">
    <a class="pbxtooltip">
      <img class="icon" src="modules/{/literal}{$module_name}{literal}/images/mail.png" />
      <div>{/literal}{$LBL_NEW}{literal}: {{NewMessages}}, {/literal}{$LBL_OLD}{literal}: {{OldMessages}}</div>
    </a>
  </div>
  {{/if}}
</div>
{/literal}
{literal}<div class="extension-card-clear" style="clear:both;"></div>{/literal}
</script>


<script type="text/x-handlebars" data-template-name="iptrunk">
<div class="trunk-card-content">
    <a class="pbxtooltip" href="#" aria-label="Trunk details">
        <img class="trunk-info-icon" src="modules/{$module_name}/images/info.png" alt="" />
        <div>
            {literal}
            {{channel}} {{#if registered}}({{ip}}){{/if}}<br/>
            {{#if active}}
            <ul>
        {{#each active}}
        <li>{{formatSince}}: {{CallerIDNum}}</li>
        {{/each}}
        </ul>
        {{/if}}
            {/literal}
        </div>
        </a>
    <div>
        {literal}
        <bdi class="trunk-title" dir="ltr">{{description}}</bdi>
        {{#each active}}
            <div class="trunk-call">
                <bdi class="extension-caller-id" dir="ltr">{{CallerIDNum}}</bdi>
                <bdi class="extension-timer" dir="ltr">{{formatSince}}</bdi>
            </div>
        {{/each}}
        {/literal}
    </div>
    <img class="trunk-icon" src="modules/{$module_name}/images/icon_trunk2.png" alt="" />
</div>
</script>
<script type="text/x-handlebars" data-template-name="dahdispan">
<div class="trunk-card-content">
    <a class="pbxtooltip" href="#" aria-label="Trunk details">
        <img class="trunk-info-icon" src="modules/{$module_name}/images/info.png" alt="" />
        <div>
            {literal}
            DAHDI/{{span}}: {{formatChanRange}}<br/>
            <!-- Mostrar los números de los canales en la alarma -->
            {{#each chan}}<span {{bindAttr style="alarmstyle"}}>{{chan}}</span>{{/each}}

            <!-- Mostrar las llamadas activas no clasificadas en un canal canal -->
            {{#if active}}
            <ul>
            {{#each active}}
            <li>{{formatSince}}: {{CallerIDNum}}</li>
            {{/each}}
            </ul>
            {{/if}}
            <!-- Mostrar las llamadas activas en cada canal -->
            <ul>
            {{#each chan}}
                {{#if active }}
                <li>{{chan}}:
                {{#each active}}
                    {{formatSince}}: {{CallerIDNum}}
                {{else}}
                    (idle)
                {{/each}}
                </li>
                {{/if}}
            {{/each}}
            </ul>
            {/literal}
        </div>
        </a>
    <div>
        {literal}
        <bdi class="trunk-title" dir="ltr">DAHDI/{{span}}: {{formatChanRange}}</bdi>
        {/literal}
    </div>
    <img class="trunk-icon" src="modules/{$module_name}/images/icon_trunk2.png" alt="" />
</div>
</script>

<script type="text/x-handlebars" data-template-name="queue">
    {literal}
    <div class="Queue-Container queue-card">
        <div class="queue-card-header">
            <div class="queue-card-title"><span class="queue-label">Queue</span> <bdi dir="ltr">{{extension}}</bdi><span class="queue-name"><span class="queue-name-separator" aria-hidden="true"> · </span><bdi dir="auto">{{description}}</bdi></span>
                {{#if oldestWait}}
                    <span class="queue-oldest-wait">Oldest wait <bdi dir="ltr">{{oldestWait}}</bdi></span>
                {{/if}}
            </div>
            <span class="queue-compact-count" title="Callers waiting">
                {{#if callers.length}}
                    <strong class="queue-waiting-count queue-waiting-active">{{callers.length}}</strong>
                {{else}}
                    <strong class="queue-waiting-count">0</strong>
                {{/if}}
            </span>
            <button type="button" class="queue-reset" title="Reset queue statistics" aria-label="Reset queue statistics"
                    onclick="refreshQueueParameters(this.closest('[data-idattr]').dataset.idattr)">
                <i class="fa fa-refresh" aria-hidden="true"></i>
            </button>
        </div>
        <div class="queueParameters queue-metrics">
            <div class="queue-metric"><strong data-queue-stat="answered">–</strong><span>Answered</span></div>
            <div class="queue-metric"><strong data-queue-stat="abandoned">–</strong><span>Abandoned</span></div>
            <div class="queue-metric"><strong data-queue-stat="answer-rate">–</strong><span>Answer rate</span></div>
        </div>
        <div class="Queue-Container-Agent-Client queue-card-body">
            <div class="Queue-Agents"></div>
            <div class="queue-waiting">
                <div class="queue-waiting-heading">
                    Waiting
                    {{#if callers.length}}
                        <strong class="queue-waiting-count queue-waiting-active">{{callers.length}}</strong>
                    {{else}}
                        <strong class="queue-waiting-count">0</strong>
                    {{/if}}
                </div>
                {{#each callers}}
                    <div class="queue-waiting-caller">
                        <bdi dir="ltr">{{CallerIDNum}}</bdi>
                        <bdi class="queue-wait-duration" dir="ltr" title="Wait time">{{#if formatWait}}{{formatWait}}{{else}}–{{/if}}</bdi>
                    </div>
                {{else}}
                    <div class="queue-waiting-empty">No callers waiting</div>
                {{/each}}
            </div>
        </div>
    </div>
    {/literal}
</script>


<script type="text/x-handlebars" data-template-name="conference">
<div style="float:left; border: black solid 0px;">
<a class="pbxtooltip" href="#">
<img src="modules/{$module_name}/images/info.png"/>
<div>
{literal}
{{extension}}: {{description}}<br/>
{{#if callers}}
{/literal}{$LBL_QUEUE_CALLERS}{literal}:<br/>
<ul>
{{#each callers}}
<li>{{CallerIDName}} &lt;{{CallerIDNum}}&gt;</li>
{{/each}}
</ul>
{{else}}
{/literal}{$LBL_QUEUE_NO_CALLERS}{literal}
{{/if}}
{/literal}
</div>
</a>
</div>
<div style="float:left; width:135px; text-align:left; padding-left:4px;">
{literal}
<b>{{extension}}:</b> {{view.truncatedDescription}}<br/>
{{#if callers }}
<span class="monitor">{/literal}{$LBL_CONF_PARTICIPANTS}{literal}: {{callers.length}} - {{formatSince}}</span><br/>
{{/if}}
{/literal}
</div>
<div style="float: right; border: black solid 0px;">
    {literal}{{view App.DroppableIconView icon="{/literal}modules/{$module_name}/images/conference.png{literal}" }}{/literal}
</div>
</script>
<script type="text/x-handlebars" data-template-name="parkinglot">
<div style="float:left; border: black solid 0px;">
<a class="pbxtooltip" href="#">
<img src="modules/{$module_name}/images/info.png"/>
<div>
{literal}
{{extension}}
{/literal}
</div>
</a>
</div>
<div style="float:left; width:135px; text-align:left; padding-left:4px;">
{literal}
<b>{/literal}{$LBL_PARKED}{literal} ({{extension}})</b><br/>
{{#if shortchannel }}
<span class="monitor">{{shortchannel}}: {{formatTimeout}}</span><br/>
{{/if}}
{/literal}
</div>
<div style="float: right; border: black solid 0px;">
{literal}{{view App.DroppableIconView icon="{/literal}modules/{$module_name}/images/parking.png{literal}" }}{/literal}
</div>
</script>
<script type="text/x-handlebars" data-template-name="editable-title">
{literal}
{{#if editing }}
{{view Ember.TextField valueBinding="description" }}
<button {{action "save" bubbles=false }}>{/literal}{$LBL_SAVE_NAME}{literal}</button>
{{else}}
<bdi dir="auto">{{description}}</bdi>
<span class="area-count">{{length}} ext</span>
<span class="paneledittitle" {{action "edit" bubbles=false }}>{/literal}{$LBL_EDIT_NAME}{literal}</span>
{{/if}}
{/literal}
</script>
</div>

<!-- لینک VoipIran - مینیمال و هماهنگ با تم Issabel -->
<div style="margin: 20px 10px 10px; padding: 14px 18px; background: #f8fff9; border: 1px solid #e0e8e2; border-left: 4px solid #27ae60; border-radius: 10px; text-align: center; box-shadow: 0 2px 8px rgba(0,0,0,0.06);">
    <a href="https://voipiran.io" target="_blank" rel="noopener" style="text-decoration: none; color: #2c3e50; font-size: 15px; font-weight: 500; display: inline-flex; align-items: center; gap: 12px; transition: color 0.2s;">
        <img src="modules/control_panel/images/voipiran.png"
             alt="VoipIran"
             loading="lazy"
             style="width: auto; height: auto; max-width: 110px; max-height: 44px; border-radius: 6px;">
        <span style="color: #27ae60;">Developed by VoipIran.io</span>
    </a>
</div>

<script type="text/javascript">
var arrLang_main = {$ARRLANG_MAIN};
var var_init = {$VAR_INIT};
{literal}
(function () {
    var root = document.getElementById('controlPanelApplication');
    if (!root) return;

    root.addEventListener('click', function (event) {
        var button = event.target.closest('.panel-fullscreen');
        if (!button) return;

        var panel = button.closest('.pbxpanel');
        if (!panel) return;

        if (!document.fullscreenEnabled) return;

        var fullscreen = document.fullscreenElement === panel
            ? document.exitFullscreen()
            : panel.requestFullscreen();
        fullscreen.catch(function (error) {
            console.warn('Could not toggle panel fullscreen:', error);
        });
    });
})();
{/literal}
</script>

