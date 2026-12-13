export default function Table({ columns, rows, rowKey = 'id' }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-sm">
        <thead className="border-b border-stone-200 text-stone-600">
          <tr>{columns.map((c) => <th key={c.key} className="px-2 py-2 font-medium">{c.label}</th>)}</tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row[rowKey]} className="border-b border-stone-100">
              {columns.map((c) => <td key={c.key} className="whitespace-nowrap px-2 py-3">{row[c.key]}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
