import { Search01Icon, SlidersHorizontalIcon, Tick02Icon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import {
  type Column,
  type ColumnDef,
  columnFilteringFeature,
  columnVisibilityFeature,
  type ColumnVisibilityState,
  createColumnHelper,
  createFilteredRowModel,
  createSortedRowModel,
  filterFn_includesString,
  functionalUpdate,
  globalFilteringFeature,
  type RowData,
  rowSelectionFeature,
  type RowSelectionState,
  rowSortingFeature,
  sortFn_alphanumeric,
  sortFn_basic,
  sortFn_datetime,
  sortFn_text,
  type SortingState,
  tableFeatures,
  type Updater,
  useTable
} from "@tanstack/react-table"
import { observeElementRect, useVirtualizer } from "@tanstack/react-virtual"
import { Menu, MenuCheckboxItem, MenuContent, MenuItemIndicator, MenuTrigger } from "@ui-sdk/react/menu"
import { matchRanges, matchSegments } from "@ui-sdk/react/text-match"
import { type ComponentProps, createContext, type ReactNode, use, useMemo, useRef, useState } from "react"
import { cn } from "../../lib/cn.ts"
import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableHeader,
  TableRow,
  TableSortButton
} from "./table.tsx"

export interface DataTableColumnMeta {
  /** `end` right-aligns numbers and their header. */
  readonly align?: "start" | "end"
  /** Column width in px; the table lays out with fixed widths. */
  readonly width?: number
  /** Name in the column menu when the header isn't plain text. */
  readonly label?: string
}

/** Sorting, a search across columns, row selection and column visibility, nothing else. */
export const dataTableFeatures = tableFeatures({
  rowSortingFeature,
  rowSelectionFeature,
  columnFilteringFeature,
  globalFilteringFeature,
  columnVisibilityFeature,
  sortedRowModel: createSortedRowModel(),
  filteredRowModel: createFilteredRowModel(),
  sortFns: { alphanumeric: sortFn_alphanumeric, basic: sortFn_basic, datetime: sortFn_datetime, text: sortFn_text },
  filterFns: { includesString: filterFn_includesString },
  columnMeta: {} as DataTableColumnMeta
})

export type DataTableFeatures = typeof dataTableFeatures

/** A column of a `DataTable`. Build them with `createDataTableColumns<Row>()`. */
// oxlint-disable-next-line typescript/no-explicit-any -- column values differ per column, as in TanStack's own ColumnDef arrays
export type DataTableColumn<TData extends RowData> = ColumnDef<DataTableFeatures, TData, any>

/** The column helper typed for `DataTable`'s features: `accessor`, `display`, `columns`. */
export const createDataTableColumns = <TData extends RowData>() => createColumnHelper<DataTableFeatures, TData>()

/** Row selection checkbox, a native input so the indeterminate state and Shift ranges work as they should. */
export function DataTableCheckbox({
  indeterminate = false,
  className,
  ...props
}: Omit<ComponentProps<"input">, "type"> & { readonly indeterminate?: boolean }) {
  return (
    <input
      type="checkbox"
      data-slot="data-table-checkbox"
      ref={(el) => {
        if (el !== null) el.indeterminate = indeterminate
      }}
      className={cn(
        "relative m-0 grid size-4 flex-none cursor-pointer appearance-none place-items-center rounded-[5px] align-middle",
        "bg-white/3 shadow-[inset_0_0_0_1px_var(--line-3)]",
        "transition-[background,box-shadow,transform] duration-(--duration-fast) ease-press",
        "hover:shadow-[inset_0_0_0_1px_rgb(255_255_255/0.35)] active:scale-90",
        "checked:bg-fg-1 checked:shadow-[inset_0_0_0_1px_var(--fg-1),0_0_10px_rgb(255_255_255/0.25)]",
        "indeterminate:bg-fg-1 indeterminate:shadow-[inset_0_0_0_1px_var(--fg-1),0_0_10px_rgb(255_255_255/0.25)]",
        "after:h-[5px] after:w-[9px] after:-translate-y-px after:scale-40 after:-rotate-45 after:border-[0_0_1.75px_1.75px] after:border-solid after:border-black after:opacity-0",
        "after:transition-[transform,opacity] after:duration-(--duration-base) after:ease-spring",
        "checked:after:scale-100 checked:after:opacity-100",
        "indeterminate:after:h-0 indeterminate:after:w-2 indeterminate:after:translate-y-0 indeterminate:after:scale-100 indeterminate:after:rotate-0 indeterminate:after:border-[0_0_1.75px_0] indeterminate:after:opacity-100",
        "focus-visible:outline-none focus-visible:shadow-[inset_0_0_0_1px_var(--line-3),0_0_0_2px_var(--ink-0),0_0_0_4px_rgb(74_163_255/0.55)]",
        "disabled:cursor-not-allowed disabled:opacity-40",
        className
      )}
      {...props}
    />
  )
}

export interface DataTableSelection<TData extends RowData> {
  readonly ids: ReadonlyArray<string>
  /** Selected rows that are loaded in `data`. */
  readonly rows: ReadonlyArray<TData>
  readonly clear: () => void
}

export interface DataTableProps<TData extends RowData> {
  readonly columns: ReadonlyArray<DataTableColumn<TData>>
  readonly data: ReadonlyArray<TData>
  /** A stable id, so selection follows the row through sorting and filtering. */
  readonly getRowId: (row: TData) => string
  /** Accessible name of the table, e.g. "Sessions". */
  readonly label: string
  /** Plural noun for the count, e.g. "sessions". */
  readonly noun?: string
  readonly initialSorting?: SortingState
  readonly initialColumnVisibility?: ColumnVisibilityState
  /** Adds the checkbox column. On by default. */
  readonly selectable?: boolean
  readonly onSelectionChange?: (ids: ReadonlyArray<string>) => void
  /** Toolbar actions shown while rows are selected, in place of the count. */
  readonly renderSelectionActions?: (selection: DataTableSelection<TData>) => ReactNode
  /** Always-visible toolbar content, before the search. */
  readonly toolbar?: ReactNode
  readonly searchPlaceholder?: string
  /** Names a row for its checkbox, e.g. the agent's name. */
  readonly getRowLabel?: (row: TData) => string
  /** Greys the row out, e.g. a revoked grant. */
  readonly isRowMuted?: (row: TData) => boolean
  /** Content when nothing matches; gets the current search. */
  readonly renderEmpty?: (query: string, clear: () => void) => ReactNode
  readonly footer?: ReactNode
  /** Height of the scrolling body, in px. */
  readonly height?: number
  readonly rowHeight?: number
  readonly className?: string
}

const noSorting: SortingState = []
const allVisible: ColumnVisibilityState = {}

const columnName = <TData extends RowData>(column: Column<DataTableFeatures, TData>) => {
  const header = column.columnDef.header
  return column.columnDef.meta?.label ?? (typeof header === "string" ? header : column.id)
}

/**
 * A virtualised data table on TanStack Table v9 and TanStack Virtual: sortable headers, a search across columns,
 * row selection with Shift ranges, a column menu, and a toolbar that turns into bulk actions while rows are selected.
 * Only the rows in view (plus overscan) are in the DOM; spacer rows keep the table's semantics.
 */
export function DataTable<TData extends RowData>({
  columns,
  data,
  getRowId,
  label,
  noun = "rows",
  initialSorting = noSorting,
  initialColumnVisibility = allVisible,
  selectable = true,
  onSelectionChange,
  renderSelectionActions,
  toolbar,
  searchPlaceholder = "Search",
  getRowLabel,
  isRowMuted,
  renderEmpty,
  footer,
  height = 520,
  rowHeight = 48,
  className
}: DataTableProps<TData>) {
  const [rowSelection, setRowSelection] = useState<RowSelectionState>({})
  const [globalFilter, setGlobalFilter] = useState("")
  const allColumns = useMemo(
    () => (selectable ? [selectColumn(label, getRowLabel), ...columns] : [...columns]),
    [selectable, label, getRowLabel, columns]
  )

  const onRowSelectionChange = (updater: Updater<RowSelectionState>) => {
    const next = functionalUpdate(updater, rowSelection)
    setRowSelection(next)
    onSelectionChange?.(Object.keys(next).filter((id) => next[id] === true))
  }

  const table = useTable({
    features: dataTableFeatures,
    columns: allColumns,
    data,
    getRowId: (row) => getRowId(row),
    globalFilterFn: "includesString",
    initialState: { sorting: initialSorting, columnVisibility: initialColumnVisibility },
    state: { rowSelection, globalFilter },
    onRowSelectionChange,
    onGlobalFilterChange: (updater) => setGlobalFilter((old) => functionalUpdate(updater, old)),
    enableSortingRemoval: false
  })

  const rows = table.getRowModel().rows
  const scrollRef = useRef<HTMLDivElement>(null)
  // oxlint-disable-next-line react/incompatible-library -- the virtualizer is mutable by design; DataTable re-renders on scroll, it isn't compiler-memoized
  const virtualizer = useVirtualizer({
    count: rows.length,
    getScrollElement: () => scrollRef.current,
    estimateSize: () => rowHeight,
    overscan: 10,
    // The body's height is fixed by `height`; use it until layout reports a size (and where there is no layout).
    initialRect: { width: 0, height },
    observeElementRect: (instance, onRect) =>
      observeElementRect(instance, (rect) => onRect(rect.height > 0 ? rect : { width: rect.width, height })),
    getItemKey: (index) => rows[index]?.id ?? index
  })
  const items = virtualizer.getVirtualItems()
  const padTop = items[0]?.start ?? 0
  const padBottom = items.length > 0 ? virtualizer.getTotalSize() - (items.at(-1)?.end ?? 0) : 0

  const leafColumns = table.getVisibleLeafColumns()
  const selectedIds = table.getSelectedRowIds()
  const clearSelection = () => table.resetRowSelection(true)
  const hideable = table.getAllLeafColumns().filter((column) => column.getCanHide())
  const query = globalFilter

  return (
    <DataTableQuery value={query}>
      <div
        data-slot="data-table"
        className={cn("grid w-full overflow-hidden rounded-[18px] bg-ink-1 shadow-hairline", className)}
      >
        <div
          data-slot="data-table-toolbar"
          className="flex min-h-[52px] flex-wrap items-center gap-2.5 border-b-[0.75px] border-line-1 py-2 pr-2.5 pl-4"
        >
          {selectedIds.length > 0 && renderSelectionActions !== undefined
            ? (
              <div className="flex animate-in items-center gap-2.5 fade-in-0 duration-(--duration-base)">
                <span className="font-mono text-[12.5px] text-fg-3 tabular-nums" aria-live="polite">
                  <b className="font-medium text-fg-1">{selectedIds.length}</b> selected
                </span>
                {renderSelectionActions({
                  ids: selectedIds,
                  rows: table.getSelectedRowModel().rows.map((row) => row.original),
                  clear: clearSelection
                })}
              </div>
            )
            : (
              <span className="font-mono text-[12.5px] text-fg-3 tabular-nums" aria-live="polite">
                <b className="font-medium text-fg-1">{rows.length.toLocaleString("en-US")}</b> {noun}
                {selectedIds.length > 0 && <>, {selectedIds.length} selected</>}
              </span>
            )}
          {toolbar}
          <label
            className={cn(
              "ml-auto flex h-8 min-w-[120px] flex-[0_1_240px] items-center gap-2 rounded-[9px] px-2.5 text-fg-3",
              "bg-white/3 shadow-[inset_0_0_0_0.75px_var(--line-2)] transition-shadow duration-(--duration-fast)",
              "focus-within:shadow-[inset_0_0_0_1px_var(--active),0_0_0_3px_rgb(74_163_255/0.18)]"
            )}
          >
            <HugeiconsIcon icon={Search01Icon} size={14} aria-hidden="true" className="flex-none" />
            <input
              type="search"
              value={query}
              onChange={(event) => table.setGlobalFilter(event.target.value)}
              placeholder={searchPlaceholder}
              aria-label={`Search ${label.toLowerCase()}`}
              className="min-w-0 flex-1 border-0 bg-transparent font-sans text-[13px] text-fg-1 outline-0 placeholder:text-fg-4 [&::-webkit-search-cancel-button]:hidden"
            />
          </label>
          {hideable.length > 0 && (
            <Menu>
              <MenuTrigger
                aria-label="Columns"
                className={cn(
                  "grid size-8 cursor-pointer place-items-center rounded-[9px] text-fg-3",
                  "shadow-[inset_0_0_0_0.75px_var(--line-2)] transition-[color,background] duration-(--duration-fast) ease-glide",
                  "hover:bg-white/5 hover:text-fg-1 data-open:bg-white/6 data-open:text-fg-1",
                  "focus-visible:outline-none focus-visible:focus-ring"
                )}
              >
                <HugeiconsIcon icon={SlidersHorizontalIcon} size={15} aria-hidden="true" />
              </MenuTrigger>
              <MenuContent
                align="end"
                sideOffset={6}
                className={cn(
                  "surface-float z-50 min-w-[180px] rounded-xl p-1 text-[13px] text-fg-2",
                  "origin-(--transform-origin) transition-[opacity,scale,filter] duration-(--duration-base) ease-spring",
                  "data-starting-style:scale-96 data-starting-style:opacity-0 data-starting-style:blur-[2px]",
                  "data-ending-style:scale-96 data-ending-style:opacity-0 data-ending-style:duration-(--duration-instant) data-ending-style:ease-exit"
                )}
              >
                {hideable.map((column) => (
                  <MenuCheckboxItem
                    key={column.id}
                    value={column.id}
                    checked={column.getIsVisible()}
                    onCheckedChange={(checked) => column.toggleVisibility(checked)}
                    className="flex h-8 cursor-pointer items-center gap-2 rounded-lg px-2 outline-none select-none data-highlighted:bg-white/6 data-highlighted:text-fg-1"
                  >
                    <MenuItemIndicator keepMounted className="grid size-4 place-items-center data-unchecked:opacity-0">
                      <HugeiconsIcon icon={Tick02Icon} size={14} aria-hidden="true" />
                    </MenuItemIndicator>
                    {columnName(column)}
                  </MenuCheckboxItem>
                ))}
              </MenuContent>
            </Menu>
          )}
        </div>

        <TableContainer
          ref={scrollRef}
          tabIndex={0}
          aria-label={`${label}, scrollable`}
          className="rounded-none bg-transparent shadow-none"
          style={{ height }}
        >
          <Table aria-label={label} aria-rowcount={rows.length + 1} className="table-fixed">
            <colgroup>
              {leafColumns.map((column) => {
                const width = column.columnDef.meta?.width
                return <col key={column.id} style={width === undefined ? undefined : { width }} />
              })}
            </colgroup>
            <TableHeader>
              {table.getHeaderGroups().map((group) => (
                <tr key={group.id} aria-rowindex={1}>
                  {group.headers.map((header) => {
                    const sorted = header.column.getIsSorted()
                    const align = header.column.columnDef.meta?.align
                    return (
                      <TableHead
                        key={header.id}
                        data-align={align}
                        aria-sort={sorted === false
                          ? (header.column.getCanSort() ? "none" : undefined)
                          : sorted === "asc"
                          ? "ascending"
                          : "descending"}
                      >
                        {header.isPlaceholder ? null : header.column.getCanSort()
                          ? (
                            <TableSortButton sorted={sorted} onClick={header.column.getToggleSortingHandler()}>
                              <table.FlexRender header={header} />
                            </TableSortButton>
                          )
                          : <table.FlexRender header={header} />}
                      </TableHead>
                    )
                  })}
                </tr>
              ))}
            </TableHeader>
            <TableBody>
              {padTop > 0 && (
                <tr aria-hidden="true">
                  <td aria-hidden="true" colSpan={leafColumns.length} className="p-0" style={{ height: padTop }} />
                </tr>
              )}
              {items.map((item) => {
                const row = rows[item.index]
                if (row === undefined) return null
                return (
                  <TableRow
                    key={row.id}
                    aria-rowindex={item.index + 2}
                    aria-selected={selectable ? row.getIsSelected() : undefined}
                    data-selected={row.getIsSelected() ? "" : undefined}
                    data-muted={isRowMuted?.(row.original) === true ? "" : undefined}
                    style={{ height: rowHeight }}
                  >
                    {row.getVisibleCells().map((cell) => (
                      <TableCell key={cell.id} data-align={cell.column.columnDef.meta?.align}>
                        <table.FlexRender cell={cell} />
                      </TableCell>
                    ))}
                  </TableRow>
                )
              })}
              {padBottom > 0 && (
                <tr aria-hidden="true">
                  <td aria-hidden="true" colSpan={leafColumns.length} className="p-0" style={{ height: padBottom }} />
                </tr>
              )}
            </TableBody>
          </Table>
          {rows.length === 0 && (
            <div
              data-slot="data-table-empty"
              className="grid justify-items-center gap-1.5 px-4 py-16 text-center text-[13.5px] text-fg-3"
            >
              {renderEmpty === undefined
                ? (
                  <>
                    <b className="font-sans text-[15px] leading-[1.3] font-medium text-fg-1">
                      {query === "" ? `No ${noun} yet` : `No ${noun} match “${query}”`}
                    </b>
                    {query !== "" && (
                      <button
                        type="button"
                        onClick={() => table.setGlobalFilter("")}
                        className="mt-2 h-8 cursor-pointer rounded-[10px] px-3 text-[13px] text-fg-2 hover:bg-white/5 hover:text-fg-1 focus-visible:outline-none focus-visible:focus-ring"
                      >
                        Clear search
                      </button>
                    )}
                  </>
                )
                : renderEmpty(query, () => table.setGlobalFilter(""))}
            </div>
          )}
        </TableContainer>

        {footer !== undefined && (
          <div
            data-slot="data-table-footer"
            className="flex h-10 items-center justify-between gap-3 border-t-[0.75px] border-line-1 px-4 font-mono text-xs text-fg-4 tabular-nums"
          >
            {footer}
          </div>
        )}
      </div>
    </DataTableQuery>
  )
}

const DataTableQuery = createContext("")

/**
 * A cell's text with the part that matches the table's search marked, through ui-sdk's text matching. Use it in
 * the cells the search reads, so people see why a row is still there.
 */
export function DataTableMatch({ text }: { readonly text: string }) {
  const query = use(DataTableQuery).trim()
  if (query === "") return text
  let offset = 0
  return matchSegments(text, matchRanges(text, query, "contains")).map((segment) => {
    const start = offset
    offset += segment.text.length
    return segment.match
      ? (
        <mark key={start} className="rounded-[3px] bg-white/14 text-fg-1 shadow-[0_0_0_1px_rgb(255_255_255/0.08)]">
          {segment.text}
        </mark>
      )
      : <span key={start}>{segment.text}</span>
  })
}

function selectColumn<TData extends RowData>(
  label: string,
  getRowLabel: ((row: TData) => string) | undefined
): DataTableColumn<TData> {
  return {
    id: "select",
    meta: { width: 44 },
    enableSorting: false,
    enableHiding: false,
    enableGlobalFilter: false,
    header: ({ table }) => (
      <DataTableCheckbox
        aria-label={`Select all ${label.toLowerCase()}`}
        checked={table.getIsAllRowsSelected()}
        indeterminate={table.getIsSomeRowsSelected() && !table.getIsAllRowsSelected()}
        onChange={table.getToggleAllRowsSelectedHandler()}
      />
    ),
    cell: ({ row }) => (
      <DataTableCheckbox
        aria-label={`Select ${getRowLabel?.(row.original) ?? `row ${row.index + 1}`}`}
        checked={row.getIsSelected()}
        disabled={!row.getCanSelect()}
        onChange={row.getToggleSelectedHandler()}
      />
    )
  }
}
