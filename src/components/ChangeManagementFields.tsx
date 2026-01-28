import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { SlidersHorizontal } from "lucide-react";
import {
  ChangeManagementMetadata,
  UrgencyLevel,
  ServiceAffecting,
  OtherImpactOption,
  ImpactDescription,
  YesNo,
  DevTechCategory,
  URGENCY_LEVELS,
  SERVICE_AFFECTING_OPTIONS,
  OTHER_IMPACT_OPTIONS,
  IMPACT_DESCRIPTIONS,
  YES_NO_OPTIONS,
  DEV_TECH_CATEGORIES,
} from "@/types/analysis";

interface ChangeManagementFieldsProps {
  metadata: ChangeManagementMetadata;
  onChange: (metadata: ChangeManagementMetadata) => void;
  disabled?: boolean;
}

export const ChangeManagementFields = ({ metadata, onChange, disabled }: ChangeManagementFieldsProps) => {
  const update = (partial: Partial<ChangeManagementMetadata>) => {
    onChange({ ...metadata, ...partial });
  };

  const showUrgencyReason = metadata.urgency === "High" || metadata.urgency === "Emergency";

  return (
    <div className="form-section">
      <div className="form-section-header">
        <div className="form-section-icon bg-amber-500/10 text-amber-600 dark:text-amber-400">
          <SlidersHorizontal className="h-4 w-4" />
        </div>
        <span className="form-section-title">Change Management Details</span>
      </div>
      <Accordion type="multiple" className="w-full border border-border/60 rounded-xl overflow-hidden">
        {/* Group 1: Scheduling & Urgency/}
        <AccordionItem value="scheduling">
          <AccordionTrigger className="px-4 py-3 text-sm font-medium hover:no-underline hover:bg-muted/30 transition-colors">
            Scheduling & Urgency
          </AccordionTrigger>
          <AccordionContent className="px-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="startDate" className="text-sm">Start Date</Label>
                <Input
                  id="startDate"
                  type="date"
                  value={metadata.startDate || ""}
                  onChange={(e) => update({ startDate: e.target.value })}
                  disabled={disabled}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="startTime" className="text-sm">Start Time (hh:mm)</Label>
                <Input
                  id="startTime"
                  type="time"
                  value={metadata.startTime || ""}
                  onChange={(e) => update({ startTime: e.target.value })}
                  disabled={disabled}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="endDate" className="text-sm">End Date</Label>
                <Input
                  id="endDate"
                  type="date"
                  value={metadata.endDate || ""}
                  onChange={(e) => update({ endDate: e.target.value })}
                  disabled={disabled}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="endTime" className="text-sm">End Time (hh:mm)</Label>
                <Input
                  id="endTime"
                  type="time"
                  value={metadata.endTime || ""}
                  onChange={(e) => update({ endTime: e.target.value })}
                  disabled={disabled}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="urgency" className="text-sm">Urgency</Label>
                <Select
                  value={metadata.urgency || ""}
                  onValueChange={(v) => update({ urgency: v as UrgencyLevel })}
                  disabled={disabled}
                >
                  <SelectTrigger id="urgency"><SelectValue placeholder="Select urgency..." /></SelectTrigger>
                  <SelectContent>
                    {URGENCY_LEVELS.map((u) => <SelectItem key={u} value={u}>{u}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>

              {showUrgencyReason && (
                <div className="space-y-2">
                  <Label htmlFor="urgencyReason" className="text-sm">If High Urgency / Emergency - Why?</Label>
                  <Input
                    id="urgencyReason"
                    placeholder="Explain the urgency..."
                    value={metadata.urgencyReason || ""}
                    onChange={(e) => update({ urgencyReason: e.target.value })}
                    disabled={disabled}
                  />
                </div>
              )}


            </div>
          </AccordionContent>
        </AccordionItem>

        {/* Group 4: Impact Assessment */}
        <AccordionItem value="impact">
          <AccordionTrigger className="px-4 py-3 text-sm font-medium hover:no-underline hover:bg-muted/30 transition-colors">
            Impact Assessment
          </AccordionTrigger>
          <AccordionContent className="px-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2 md:col-span-2">
                <Label className="text-sm">Service affecting: 4G / 5G / Voice / Other?</Label>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-2 p-3 border border-border/60 rounded-lg bg-background/40">
                  {SERVICE_AFFECTING_OPTIONS.map((s) => {
                    const selected = metadata.serviceAffecting || [];
                    const isChecked = selected.includes(s);
                    return (
                      <label key={s} className="flex items-center gap-2 text-sm cursor-pointer">
                        <Checkbox
                          checked={isChecked}
                          onCheckedChange={(checked) => {
                            const updated = checked
                              ? [...selected, s]
                              : selected.filter((v) => v !== s);
                            const otherReset = s === "Other" && !checked
                              ? { otherImpact: ["None"] as OtherImpactOption[] }
                              : {};
                            update({ serviceAffecting: updated as ServiceAffecting[], ...otherReset });
                          }}
                          disabled={disabled}
                        />
                        {s}
                      </label>
                    );
                  })}
                </div>
              </div>

              {(metadata.serviceAffecting || []).includes("Other") && (
                <div className="space-y-2 md:col-span-2">
                  <Label className="text-sm">Other Impact (non 4G / 5G) - Select All Applicable</Label>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2 p-3 border border-border/60 rounded-lg bg-background/40 max-h-48 overflow-y-auto">
                    {OTHER_IMPACT_OPTIONS.map((o) => {
                      const selected = metadata.otherImpact || [];
                      const isChecked = selected.includes(o);
                      return (
                        <label key={o} className="flex items-center gap-2 text-sm cursor-pointer">
                          <Checkbox
                            checked={isChecked}
                            onCheckedChange={(checked) => {
                              const updated = checked
                                ? [...selected, o]
                                : selected.filter((v) => v !== o);
                              update({ otherImpact: updated as OtherImpactOption[] });
                            }}
                            disabled={disabled}
                          />
                          {o}
                        </label>
                      );
                    })}
                  </div>
                </div>
              )}

              <div className="space-y-2">
                <Label htmlFor="impactDescription" className="text-sm">Impact Description</Label>
                <Select
                  value={metadata.impactDescription || ""}
                  onValueChange={(v) => update({ impactDescription: v as ImpactDescription })}
                  disabled={disabled}
                >
                  <SelectTrigger id="impactDescription"><SelectValue placeholder="Select impact..." /></SelectTrigger>
                  <SelectContent>
                    {IMPACT_DESCRIPTIONS.map((d) => <SelectItem key={d} value={d}>{d}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="impactDuration" className="text-sm">Impact Duration in minutes (if any)</Label>
                <Input
                  id="impactDuration"
                  type="number"
                  min="0"
                  placeholder="e.g. 30"
                  value={metadata.impactDurationMinutes ?? ""}
                  onChange={(e) => update({ impactDurationMinutes: e.target.value ? Number(e.target.value) : undefined })}
                  disabled={disabled}
                />
              </div>

              <div className="space-y-2 md:col-span-2">
                <Label htmlFor="regionsAffected" className="text-sm">Regions Affected (list all separated by a comma)</Label>
                <Input
                  id="regionsAffected"
                  placeholder="e.g. Gauteng, Western Cape, KZN..."
                  value={metadata.regionsAffected || ""}
                  onChange={(e) => update({ regionsAffected: e.target.value })}
                  disabled={disabled}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="impactsRoaming" className="text-sm">Will this Change impact Vodacom Roaming subscribers?</Label>
                <Select
                  value={metadata.impactsRoamingSubscribers || ""}
                  onValueChange={(v) => update({ impactsRoamingSubscribers: v as YesNo })}
                  disabled={disabled}
                >
                  <SelectTrigger id="impactsRoaming"><SelectValue placeholder="Select..." /></SelectTrigger>
                  <SelectContent>
                    {YES_NO_OPTIONS.map((o) => <SelectItem key={o} value={o}>{o}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </AccordionContent>
        </AccordionItem>

        {/* Group 5: Additional Details */}
        <AccordionItem value="additional">
          <AccordionTrigger className="px-4 py-3 text-sm font-medium hover:no-underline hover:bg-muted/30 transition-colors">
            Additional Details
          </AccordionTrigger>
          <AccordionContent className="px-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="thirdPartyRef" className="text-sm">3rd Party ref (if any)</Label>
                <Input
                  id="thirdPartyRef"
                  placeholder="Optional reference..."
                  value={metadata.thirdPartyRef || ""}
                  onChange={(e) => update({ thirdPartyRef: e.target.value })}
                  disabled={disabled}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="testedInPreProd" className="text-sm">Has this change been Tested in a SIT/ Pre-Prod environment?</Label>
                <Select
                  value={metadata.testedInPreProd || ""}
                  onValueChange={(v) => update({ testedInPreProd: v as YesNo })}
                  disabled={disabled}
                >
                  <SelectTrigger id="testedInPreProd"><SelectValue placeholder="Select..." /></SelectTrigger>
                  <SelectContent>
                    {YES_NO_OPTIONS.map((o) => <SelectItem key={o} value={o}>{o}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>

              {metadata.cmCategory === "Software Engineering" && (
                <>
                  <div className="space-y-2">
                    <Label htmlFor="passedQA" className="text-sm">Has this change passed QA? - (Dev only)</Label>
                    <Select
                      value={metadata.passedQA || ""}
                      onValueChange={(v) => update({ passedQA: v as YesNo })}
                      disabled={disabled}
                    >
                      <SelectTrigger id="passedQA"><SelectValue placeholder="Select..." /></SelectTrigger>
                      <SelectContent>
                        {YES_NO_OPTIONS.map((o) => <SelectItem key={o} value={o}>{o}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="requiresAPIChange" className="text-sm">Does this change require an API change?</Label>
                    <Select
                      value={metadata.requiresAPIChange || ""}
                      onValueChange={(v) => update({ requiresAPIChange: v as YesNo })}
                      disabled={disabled}
                    >
                      <SelectTrigger id="requiresAPIChange"><SelectValue placeholder="Select..." /></SelectTrigger>
                      <SelectContent>
                        {YES_NO_OPTIONS.map((o) => <SelectItem key={o} value={o}>{o}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="devTechCategory" className="text-sm">Dev Only - Tech Category</Label>
                    <Select
                      value={metadata.devTechCategory || ""}
                      onValueChange={(v) => update({ devTechCategory: v as DevTechCategory })}
                      disabled={disabled}
                    >
                      <SelectTrigger id="devTechCategory"><SelectValue placeholder="Select category..." /></SelectTrigger>
                      <SelectContent>
                        {DEV_TECH_CATEGORIES.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                </>
              )}
            </div>
          </AccordionContent>
        </AccordionItem>
      </Accordion>
    </div>
  );
};

