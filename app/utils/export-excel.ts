export interface ExcelColumn {
  header: string
  key: string
  width?: number
}

export interface ExcelSheet {
  name: string
  columns: ExcelColumn[]
  rows: Array<Record<string, string | number | boolean | null>>
}

export function safeExcelCellValue(
  value: string | number | boolean | null,
): string | number | boolean | null | { richText: Array<{ text: string }> } {
  if (typeof value === 'string' && /^[\s\uFEFF]*[=+\-@]/u.test(value)) {
    return { richText: [{ text: value }] }
  }
  return value
}

export async function exportExcelFile(filename: string, sheets: ExcelSheet[]): Promise<void> {
  const { default: ExcelJS } = await import('exceljs')
  const workbook = new ExcelJS.Workbook()
  workbook.creator = 'PrintFlow'
  workbook.created = new Date()

  for (const sheet of sheets) {
    const worksheet = workbook.addWorksheet(sheet.name.slice(0, 31))
    worksheet.columns = sheet.columns.map((column) => ({
      header: column.header,
      key: column.key,
      width: column.width ?? 18,
    }))
    worksheet.addRows(
      sheet.rows.map((row) =>
        Object.fromEntries(
          Object.entries(row).map(([key, value]) => [
            key,
            safeExcelCellValue(value),
          ]),
        ),
      ),
    )
    worksheet.getRow(1).font = { bold: true, color: { argb: 'FFFFFFFF' } }
    worksheet.getRow(1).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF17233F' } }
    worksheet.views = [{ state: 'frozen', ySplit: 1 }]
    if (sheet.rows.length) {
      worksheet.autoFilter = {
        from: { row: 1, column: 1 },
        to: { row: sheet.rows.length + 1, column: sheet.columns.length },
      }
    }
  }

  const buffer = await workbook.xlsx.writeBuffer()
  const blob = new Blob([buffer], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename.endsWith('.xlsx') ? filename : `${filename}.xlsx`
  link.click()
  window.setTimeout(() => URL.revokeObjectURL(url), 1000)
}
