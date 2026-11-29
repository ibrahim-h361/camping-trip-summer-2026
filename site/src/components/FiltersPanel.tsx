import type { ReactNode } from 'react'
import { Box, Button, CheckboxGroup, Flex, Select, Separator, Slider, Switch, Text } from '@radix-ui/themes'
import type { AvailabilityStatus } from '../types'
import {
  AMENITIES,
  type AmenityKey,
  type Filters,
  OPERATORS,
  STATUS_META,
  STATUS_ORDER,
  activeFilterCount,
  formatCost,
  formatMinutes,
} from '../lib/format'

export interface FilterBounds {
  regions: { name: string; count: number }[]
  maxDrive: number // minutes, rounded up
  maxCost: number // NZD, rounded up
}

interface Props {
  filters: Filters
  bounds: FilterBounds
  onChange: (f: Filters) => void
  onClear: () => void
  /** false inside the filters sheet, which has its own title and clear button */
  showTitle?: boolean
}

function Group({ label, children }: { label: string; children: ReactNode }) {
  return (
    <Flex direction="column" gap="2">
      <Text as="div" size={{ initial: '2', md: '1' }} weight="bold" color="gray" className="filter-label">
        {label}
      </Text>
      {children}
    </Flex>
  )
}

function Toggle({ label, checked, onChange }: { label: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <Text as="label" size="2" className="toggle-row">
      <Flex gap="2" align="center" justify="between">
        {label}
        <Switch size={{ initial: "3", md: "1" }} checked={checked} onCheckedChange={onChange} />
      </Flex>
    </Text>
  )
}

const OPERATOR_LABEL: Record<string, string> = {
  DOC: 'DOC',
  'Private holiday park': 'Holiday park',
  Council: 'Council',
  Other: 'Other',
}

export function FiltersPanel({ filters: f, bounds, onChange, onClear, showTitle = true }: Props) {
  const set = <K extends keyof Filters>(k: K, v: Filters[K]) => onChange({ ...f, [k]: v })
  const n = activeFilterCount(f)
  const driveStep = 15
  const costStep = bounds.maxCost > 2000 ? 100 : 50

  return (
    <Flex direction="column" gap="4" className="filters">
      {/* In the phone sheet the title and "Clear all" live in the sheet's own header / footer. */}
      {showTitle && (
        <Flex justify="between" align="center">
          <Text size="3" weight="bold">
            Filters
          </Text>
          <Button size="1" variant="ghost" onClick={onClear} disabled={n === 0}>
            Clear all{n ? ` (${n})` : ''}
          </Button>
        </Flex>
      )}

      <Group label="Availability">
        <CheckboxGroup.Root
          size="2"
          value={f.statuses}
          onValueChange={(v) => set('statuses', v as AvailabilityStatus[])}
          name="status"
        >
          {STATUS_ORDER.map((s) => (
            <CheckboxGroup.Item key={s} value={s}>
              <Flex align="center" gap="2">
                <span className={`legend-dot pin--${s}`} aria-hidden />
                {STATUS_META[s].label}
              </Flex>
            </CheckboxGroup.Item>
          ))}
        </CheckboxGroup.Root>
      </Group>

      <Separator size="4" />

      <Group label={`Max drive time: ${f.maxDrive == null ? 'Any' : formatMinutes(f.maxDrive)}`}>
        <Slider
          size={{ initial: '3', md: '2' }}
          aria-label="Maximum drive time"
          min={driveStep * 2}
          max={bounds.maxDrive}
          step={driveStep}
          value={[f.maxDrive ?? bounds.maxDrive]}
          onValueChange={([v]) => set('maxDrive', v >= bounds.maxDrive ? null : v)}
        />
      </Group>

      <Group label={`Max est. trip cost: ${f.maxCost == null ? 'Any' : formatCost(f.maxCost)}`}>
        <Slider
          size={{ initial: '3', md: '2' }}
          aria-label="Maximum estimated trip cost"
          min={0}
          max={bounds.maxCost}
          step={costStep}
          value={[f.maxCost ?? bounds.maxCost]}
          onValueChange={([v]) => set('maxCost', v >= bounds.maxCost ? null : v)}
        />
        <Text size={{ initial: '2', md: '1' }} color="gray">
          Unknown values are hidden when a limit is set.
        </Text>
      </Group>

      <Separator size="4" />

      <Group label="Kid-friendly">
        <Select.Root
          size={{ initial: '3', md: '2' }}
          value={f.minKid == null ? 'any' : String(f.minKid)}
          onValueChange={(v) => set('minKid', v === 'any' ? null : Number(v))}
        >
          <Select.Trigger aria-label="Kid-friendly rating" />
          <Select.Content>
            <Select.Item value="any">Any rating</Select.Item>
            <Select.Item value="3">Great only</Select.Item>
            <Select.Item value="2">Good or better</Select.Item>
            <Select.Item value="1">OK or better</Select.Item>
          </Select.Content>
        </Select.Root>
      </Group>

      <Group label="Region">
        <CheckboxGroup.Root size="2" value={f.regions} onValueChange={(v) => set('regions', v)} name="region">
          {bounds.regions.map((r) => (
            <CheckboxGroup.Item key={r.name} value={r.name}>
              {r.name}{' '}
              <Text color="gray" size={{ initial: '2', md: '1' }}>
                ({r.count})
              </Text>
            </CheckboxGroup.Item>
          ))}
        </CheckboxGroup.Root>
      </Group>

      <Group label="Operator">
        <CheckboxGroup.Root size="2" value={f.operators} onValueChange={(v) => set('operators', v)} name="operator">
          {OPERATORS.map((o) => (
            <CheckboxGroup.Item key={o} value={o}>
              {OPERATOR_LABEL[o]}
            </CheckboxGroup.Item>
          ))}
        </CheckboxGroup.Root>
      </Group>

      <Separator size="4" />

      <Group label="Activities & rules">
        <Toggle label="Has water activities" checked={f.water} onChange={(v) => set('water', v)} />
        <Toggle label="Kayak / boat hire" checked={f.boatHire} onChange={(v) => set('boatHire', v)} />
        <Toggle label="Has hikes" checked={f.hikes} onChange={(v) => set('hikes', v)} />
        <Toggle label="Dogs allowed" checked={f.dogs} onChange={(v) => set('dogs', v)} />
      </Group>

      <Group label="Amenities">
        <CheckboxGroup.Root
          size="2"
          value={f.amenities}
          onValueChange={(v) => set('amenities', v as AmenityKey[])}
          name="amenities"
        >
          <Box className="amenity-grid">
            {AMENITIES.map((a) => (
              <CheckboxGroup.Item key={a.key} value={a.key}>
                {a.label}
              </CheckboxGroup.Item>
            ))}
          </Box>
        </CheckboxGroup.Root>
      </Group>
    </Flex>
  )
}
