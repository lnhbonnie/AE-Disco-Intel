import { useState } from 'react';
import { PageIntro, EditableTextarea, MetadataRail, SectionHeader, SubgroupHeader, BodyText, FieldLabel, NamedValue, DiscoveryValue } from '@/components/shared';
import { usePageEdit } from '@/hooks/use-page-edit';

function MetricRow({
  type,
  metric,
  baseline,
  target,
  baselineStatus,
  baselineSource,
  targetStatus,
  targetSource,
  editMode,
  onMetricChange,
  onBaselineChange,
  onTargetChange,
  compact = false
}: any) {
  const baselineNeedsDiscovery = baselineStatus === "Need Further Discovery";
  const targetNeedsDiscovery = targetStatus === "Need Further Discovery";

  return (
    <div className={`flex flex-col lg:flex-row items-start gap-4 ${compact ? 'py-2' : 'py-4'} border-b border-[var(--line)] last:border-0`}>
      <div className="w-full lg:w-[35%] shrink-0">
        {type && <FieldLabel className="mb-1 block">{type}</FieldLabel>}
        {editMode ? (
          <EditableTextarea editMode={editMode} value={metric} onChange={onMetricChange} className="font-semibold" />
        ) : (
          <NamedValue>{metric}</NamedValue>
        )}
      </div>
      <div className="flex-1 w-full min-w-0 grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-4">
        <div className="flex flex-col gap-2">
          <FieldLabel>Baseline</FieldLabel>
          {editMode ? (
            <EditableTextarea editMode={editMode} value={baseline} onChange={onBaselineChange} variant={baselineNeedsDiscovery ? "discovery" : "body"} />
          ) : (
            <div className="flex items-start justify-between gap-3">
              {baselineNeedsDiscovery ? <DiscoveryValue>{baseline}</DiscoveryValue> : <BodyText>{baseline}</BodyText>}
              <MetadataRail status={baselineStatus} sources={baselineSource ? [baselineSource] : []} />
            </div>
          )}
        </div>
        <div className="flex flex-col gap-2">
          <FieldLabel>Target</FieldLabel>
          {editMode ? (
            <EditableTextarea editMode={editMode} value={target} onChange={onTargetChange} variant={targetNeedsDiscovery ? "discovery" : "body"} />
          ) : (
             <div className="flex items-start justify-between gap-3">
                {targetNeedsDiscovery ? <DiscoveryValue>{target}</DiscoveryValue> : <BodyText>{target}</BodyText>}
               <MetadataRail status={targetStatus} sources={targetSource ? [targetSource] : []} />
             </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function MetricsPage() {
  const { editMode, setEditMode, getEditedValue, saveEdits } = usePageEdit('metrics');
  const [localEdits, setLocalEdits] = useState<Record<string, string>>({});
  
  const baselineTime = "6–8 weeks";
  const baselineHours = "40–60 hours";
  const targetTime = "≤2 weeks";
  const targetHours = "<20 hours";
  const adoptionTarget = "25 builders / 3 BUs";

  const handleEdit = () => { setLocalEdits({}); setEditMode(true); };
  const handleCancel = () => { setLocalEdits({}); setEditMode(false); };
  const handleSave = () => { saveEdits(localEdits); setEditMode(false); };
  const updateLocal = (key: string, val: string) => setLocalEdits(prev => ({ ...prev, [key]: val }));
  const val = (key: string, def: string) => editMode && localEdits[key] !== undefined ? localEdits[key] : getEditedValue(key, def);

  return (
    <main className="main-content fade-in">
      <PageIntro
        title="Metrics"
        editMode={editMode}
        onEdit={handleEdit}
        onCancel={handleCancel}
        onSave={handleSave}
      />

      <div className="panel overflow-hidden mb-[24px]">
        <SectionHeader title="Business Value Metrics" metadata={<MetadataRail contributor="AI" />} />
        <div className="p-5">
          <div className="mb-5 last:mb-0">
            <div className="mb-4">
              <FieldLabel className="mb-1 block">OUTCOME 1</FieldLabel>
              {editMode ? (
                <EditableTextarea editMode={editMode} value={val('mbo-1', "Improve time-to-value for priority business initiatives.")} onChange={v => updateLocal('mbo-1', v)} className="font-semibold text-[13px]" />
              ) : (
                <SubgroupHeader>{val('mbo-1', "Improve time-to-value for priority business initiatives.")}</SubgroupHeader>
              )}
            </div>
            <div className="flex flex-col">
              <MetricRow
                type="EXECUTIVE-LEVEL SUCCESS METRIC"
                metric={val('m-1', "Time-to-Value for Priority Business Initiatives")}
                baseline={val('m-1-b', "Establish baseline")}
                target={val('m-1-t', "Define target with customer")}
                baselineStatus="Need Further Discovery"
                targetStatus="Need Further Discovery"
                editMode={editMode} onMetricChange={(v: string) => updateLocal('m-1', v)} onBaselineChange={(v: string) => updateLocal('m-1-b', v)} onTargetChange={(v: string) => updateLocal('m-1-t', v)}
              />
              <MetricRow
                type="SUPPORTING OPERATING METRICS"
                metric={val('m-2', "Application Delivery Cycle Time")}
                baseline={val('m-2-b', baselineTime)}
                target={val('m-2-t', targetTime)}
                editMode={editMode} onMetricChange={(v: string) => updateLocal('m-2', v)} onBaselineChange={(v: string) => updateLocal('m-2-b', v)} onTargetChange={(v: string) => updateLocal('m-2-t', v)}
              />
              <MetricRow
                type=""
                metric={val('m-x1', "Applications / Workflows Delivered per Quarter")}
                baseline={val('m-x1-b', "Establish baseline")}
                target={val('m-x1-t', "Define target with customer")}
                baselineStatus="Need Further Discovery"
                targetStatus="Need Further Discovery"
                editMode={editMode} onMetricChange={(v: string) => updateLocal('m-x1', v)} onBaselineChange={(v: string) => updateLocal('m-x1-b', v)} onTargetChange={(v: string) => updateLocal('m-x1-t', v)}
              />
            </div>
          </div>

          <div className="mb-5 last:mb-0 border-t border-[var(--line)] pt-5">
            <div className="mb-4">
              <FieldLabel className="mb-1 block">OUTCOME 2</FieldLabel>
              {editMode ? (
                <EditableTextarea editMode={editMode} value={val('mbo-2', "Recover central engineering capacity for higher-priority enterprise work.")} onChange={v => updateLocal('mbo-2', v)} className="font-semibold text-[13px]" />
              ) : (
                <SubgroupHeader>{val('mbo-2', "Recover central engineering capacity for higher-priority enterprise work.")}</SubgroupHeader>
              )}
            </div>
            <div className="flex flex-col">
              <MetricRow
                type="EXECUTIVE-LEVEL SUCCESS METRIC"
                metric={val('m-3', "Engineering Capacity Reallocated to Higher-Priority Work")}
                baseline={val('m-3-b', "Establish baseline")}
                target={val('m-3-t', "Define target with customer")}
                baselineStatus="Need Further Discovery"
                targetStatus="Need Further Discovery"
                editMode={editMode} onMetricChange={(v: string) => updateLocal('m-3', v)} onBaselineChange={(v: string) => updateLocal('m-3-b', v)} onTargetChange={(v: string) => updateLocal('m-3-t', v)}
              />
              <MetricRow
                type="SUPPORTING OPERATING METRICS"
                metric={val('m-4', "Central Engineering Hours per Application")}
                baseline={val('m-4-b', baselineHours)}
                target={val('m-4-t', targetHours)}
                editMode={editMode} onMetricChange={(v: string) => updateLocal('m-4', v)} onBaselineChange={(v: string) => updateLocal('m-4-b', v)} onTargetChange={(v: string) => updateLocal('m-4-t', v)}
              />
              <MetricRow
                type=""
                metric={val('m-x2', "Manual Workflow Hours")}
                baseline={val('m-x2-b', "Establish baseline")}
                target={val('m-x2-t', "Define target with customer")}
                baselineStatus="Need Further Discovery"
                targetStatus="Need Further Discovery"
                editMode={editMode} onMetricChange={(v: string) => updateLocal('m-x2', v)} onBaselineChange={(v: string) => updateLocal('m-x2-b', v)} onTargetChange={(v: string) => updateLocal('m-x2-t', v)}
              />
            </div>
          </div>
        </div>
      </div>

      <div className="panel overflow-hidden mb-[24px]">
        <SectionHeader title="Pilot Adoption & Governance Metrics" metadata={<MetadataRail contributor="AI" />} />
        <div className="px-5 pt-3 pb-3 flex flex-col">
          <MetricRow
            compact
            type="SUPPORTING OPERATING METRICS"
            metric={val('m-5', "Active Governed Builders / Business Units")}
            baseline={val('m-5-b', "Establish baseline")}
            target={val('m-5-t', adoptionTarget)}
            baselineStatus="Need Further Discovery"
            editMode={editMode} onMetricChange={(v: string) => updateLocal('m-5', v)} onBaselineChange={(v: string) => updateLocal('m-5-b', v)} onTargetChange={(v: string) => updateLocal('m-5-t', v)}
          />
          <MetricRow
            compact
            type=""
            metric={val('m-6', "Security Review-to-Publish Cycle Time")}
            baseline={val('m-6-b', "Establish baseline")}
            target={val('m-6-t', "Define target with customer")}
            baselineStatus="Need Further Discovery"
            targetStatus="Need Further Discovery"
            editMode={editMode} onMetricChange={(v: string) => updateLocal('m-6', v)} onBaselineChange={(v: string) => updateLocal('m-6-b', v)} onTargetChange={(v: string) => updateLocal('m-6-t', v)}
          />
        </div>
      </div>
    </main>
  );
}
