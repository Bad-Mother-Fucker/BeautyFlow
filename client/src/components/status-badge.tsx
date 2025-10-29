// StatusBadge - Reusable component for status indicators
// Following design_guidelines.md: Small rounded pills with appropriate colors
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

type StatusType = 
  | 'in_attesa' | 'chiuso' | 'rinviato' | 'annullato' // Appuntamento stati
  | 'aperta' | 'chiusa_win' | 'chiusa_loss' // Opportunity stati
  | 'in_corso' | 'ricevuto' // Ordine stati
  | 'attiva' | 'inattiva'; // Generic active/inactive

interface StatusBadgeProps {
  status: StatusType;
  className?: string;
}

const statusConfig: Record<StatusType, { label: string; className: string }> = {
  // Appointment statuses
  in_attesa: {
    label: "In Attesa",
    className: "bg-[#00BCD4]/10 text-[#00BCD4] border-[#00BCD4]/20",
  },
  chiuso: {
    label: "Chiuso",
    className: "bg-[#4CAF50]/10 text-[#4CAF50] border-[#4CAF50]/20",
  },
  rinviato: {
    label: "Rinviato",
    className: "bg-amber-500/10 text-amber-700 border-amber-500/20 dark:text-amber-400",
  },
  annullato: {
    label: "Annullato",
    className: "bg-red-500/10 text-red-700 border-red-500/20 dark:text-red-400",
  },
  // Opportunity statuses
  aperta: {
    label: "Aperta",
    className: "bg-[#00BCD4]/10 text-[#00BCD4] border-[#00BCD4]/20",
  },
  chiusa_win: {
    label: "Chiusa - Win",
    className: "bg-[#4CAF50]/10 text-[#4CAF50] border-[#4CAF50]/20",
  },
  chiusa_loss: {
    label: "Chiusa - Loss",
    className: "bg-gray-500/10 text-gray-700 border-gray-500/20 dark:text-gray-400",
  },
  // Order statuses
  in_corso: {
    label: "In Corso",
    className: "bg-[#00BCD4]/10 text-[#00BCD4] border-[#00BCD4]/20",
  },
  ricevuto: {
    label: "Ricevuto",
    className: "bg-[#4CAF50]/10 text-[#4CAF50] border-[#4CAF50]/20",
  },
  // Generic statuses
  attiva: {
    label: "Attiva",
    className: "bg-[#4CAF50]/10 text-[#4CAF50] border-[#4CAF50]/20",
  },
  inattiva: {
    label: "Inattiva",
    className: "bg-gray-500/10 text-gray-700 border-gray-500/20 dark:text-gray-400",
  },
};

export function StatusBadge({ status, className }: StatusBadgeProps) {
  const config = statusConfig[status];

  return (
    <Badge
      variant="outline"
      className={cn(
        "rounded-full px-3 py-1 text-xs font-medium border",
        config.className,
        className
      )}
      data-testid={`badge-status-${status}`}
    >
      {config.label}
    </Badge>
  );
}
