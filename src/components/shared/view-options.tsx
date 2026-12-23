import { LayoutGrid, LayoutList } from 'lucide-react'

/** The card/list switch's two faces; on a phone the icon alone shows. */
export const viewOptions = <Card extends string>(card: Card) =>
  [
    {
      value: card,
      label: <span className="max-sm:sr-only">Card</span>,
      icon: <LayoutGrid size={16} aria-hidden="true" />,
    },
    {
      value: 'list' as const,
      label: <span className="max-sm:sr-only">List</span>,
      icon: <LayoutList size={16} aria-hidden="true" />,
    },
  ] as const
