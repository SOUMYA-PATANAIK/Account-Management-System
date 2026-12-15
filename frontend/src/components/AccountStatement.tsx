import { jsPDF } from 'jspdf'
import { Download } from 'lucide-react'

type User = {
  full_name: string
  email: string
  role: string
}

type Account = {
  account_number: string
  balance: string | number
  created_at: string
}

type Transaction = {
  id: number
  amount: string | number
  transaction_type: string
  status: string
  timestamp: string
}

type Props = {
  user: User | null
  account: Account | null
  transactions: Transaction[]
}

const money = (amount: string | number) =>
  `Rs. ${Number(amount).toFixed(2)}`

export default function AccountStatement({
  user,
  account,
  transactions,
}: Props) {
  const downloadStatement = () => {
    if (!user || !account) return

    const pdf = new jsPDF()
    const pageWidth = pdf.internal.pageSize.getWidth()
    const pageHeight = pdf.internal.pageSize.getHeight()

    const margin = 15
    let y = 20

    const addLine = () => {
      pdf.setDrawColor(210, 210, 210)
      pdf.line(margin, y, pageWidth - margin, y)
      y += 9
    }

    const addPageIfNeeded = (space = 15) => {
      if (y + space > pageHeight - 18) {
        pdf.addPage()
        y = 20
      }
    }

    // Header
    pdf.setFillColor(25, 65, 160)
    pdf.rect(0, 0, pageWidth, 42, 'F')

    pdf.setTextColor(255, 255, 255)
    pdf.setFontSize(21)
    pdf.setFont('helvetica', 'bold')
    pdf.text('MyBank', margin, 19)

    pdf.setFontSize(11)
    pdf.setFont('helvetica', 'normal')
    pdf.text('ACCOUNT STATEMENT', margin, 29)

    pdf.setFontSize(9)
    pdf.text(
      `Generated: ${new Date().toLocaleString('en-IN')}`,
      margin,
      36
    )

    y = 55

    // Customer details
    pdf.setTextColor(30, 30, 30)
    pdf.setFontSize(13)
    pdf.setFont('helvetica', 'bold')
    pdf.text('Account Information', margin, y)
    y += 10

    pdf.setFontSize(10)
    pdf.setFont('helvetica', 'normal')

    const details = [
      ['Customer Name', user.full_name],
      ['Email Address', user.email],
      ['Account Number', account.account_number],
      ['Account Role', user.role],
      ['Account Opening Date', new Date(account.created_at).toLocaleDateString('en-IN')],
      ['Available Balance', money(account.balance)],
    ]

    details.forEach(([label, value]) => {
      pdf.setFont('helvetica', 'bold')
      pdf.text(`${label}:`, margin, y)

      pdf.setFont('helvetica', 'normal')
      pdf.text(String(value || 'N/A'), 65, y)

      y += 8
    })

    y += 5
    addLine()

    // Transaction heading
    pdf.setFontSize(13)
    pdf.setFont('helvetica', 'bold')
    pdf.text('Transaction History', margin, y)
    y += 10

    // Table headings
    const columns = [
      { x: margin, label: 'ID' },
      { x: 32, label: 'Type' },
      { x: 68, label: 'Amount' },
      { x: 112, label: 'Date' },
      { x: 160, label: 'Status' },
    ]

    const drawTableHeader = () => {
      pdf.setFillColor(235, 240, 250)
      pdf.rect(margin, y - 6, pageWidth - margin * 2, 11, 'F')

      pdf.setTextColor(30, 50, 90)
      pdf.setFontSize(9)
      pdf.setFont('helvetica', 'bold')

      columns.forEach(column => {
        pdf.text(column.label, column.x, y)
      })

      y += 10
    }

    drawTableHeader()

    pdf.setFont('helvetica', 'normal')
    pdf.setFontSize(8)
    pdf.setTextColor(40, 40, 40)

    if (transactions.length === 0) {
      pdf.text('No transactions available.', margin, y)
      y += 10
    } else {
      transactions.forEach(transaction => {
        addPageIfNeeded(14)

        if (y === 20) {
          drawTableHeader()
        }

        const date = new Date(transaction.timestamp).toLocaleDateString('en-IN')
        const type = transaction.transaction_type.toLowerCase()
        const status = transaction.status.toLowerCase()

        pdf.text(String(transaction.id), columns[0].x, y)
        pdf.text(type.slice(0, 15), columns[1].x, y)
        pdf.text(money(transaction.amount), columns[2].x, y)
        pdf.text(date, columns[3].x, y)
        pdf.text(status.slice(0, 12), columns[4].x, y)

        y += 9

        pdf.setDrawColor(230, 230, 230)
        pdf.line(margin, y - 4, pageWidth - margin, y - 4)
      })
    }

    // Footer
    addPageIfNeeded(20)
    y += 8

    pdf.setFontSize(8)
    pdf.setTextColor(110, 110, 110)
    pdf.text(
      'MyBank Account Management System - Generated Account Statement',
      margin,
      y
    )

    pdf.save(`MyBank_Statement_${account.account_number}.pdf`)
  }

  return (
    <button
      type="button"
      onClick={downloadStatement}
      disabled={!account || !user}
      className="flex items-center gap-2 px-4 py-2.5 bg-blue-500/10 border border-blue-500/20 rounded-xl text-sm text-blue-400 hover:bg-blue-500/20 transition disabled:opacity-50"
    >
      <Download size={16} />
      Download Account Statement
    </button>
  )
}
