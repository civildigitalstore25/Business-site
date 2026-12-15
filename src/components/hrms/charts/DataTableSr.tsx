import type { DataTableSrProps } from "@/types/hrms";

/** Screen-reader table mirroring a chart, so no figure is conveyed by graphics alone. */
export function DataTableSr({ caption, header, rows }: DataTableSrProps) {
  return (
    <table className="sr-only">
      <caption>{caption}</caption>
      <thead>
        <tr>
          <th scope="col">{header[0]}</th>
          <th scope="col">{header[1]}</th>
        </tr>
      </thead>
      <tbody>
        {rows.map(([name, value]) => (
          <tr key={name}>
            <th scope="row">{name}</th>
            <td>{value}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
