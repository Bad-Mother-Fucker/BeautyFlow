// AppSidebar - Main navigation for the beauty center management system
// Following design_guidelines.md: Sidebar navigation with grouped items
import {
  Calendar,
  Users,
  Package,
  TrendingUp,
  FileText,
  Settings,
  Tag,
  ShoppingCart,
  BarChart3,
  Home,
  ClipboardList,
  UserCog,
  Key,
} from "lucide-react";
import { Link, useLocation } from "wouter";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarGroupContent,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarHeader,
  SidebarFooter,
  SidebarRail,
} from "@/components/ui/sidebar";

const navigationItems = [
  {
    title: "Dashboard",
    items: [
      {
        title: "Home",
        url: "/",
        icon: Home,
      },
      {
        title: "Statistiche",
        url: "/statistiche",
        icon: BarChart3,
      },
    ],
  },
  {
    title: "Gestione Clienti",
    items: [
      {
        title: "Opportunity Lead",
        url: "/opportunity-lead",
        icon: TrendingUp,
      },
      {
        title: "Opportunity Customer",
        url: "/opportunity-customer",
        icon: TrendingUp,
      },
      {
        title: "Clienti",
        url: "/clienti",
        icon: Users,
      },
      {
        title: "Appuntamenti",
        url: "/appuntamenti",
        icon: Calendar,
      },
    ],
  },
  {
    title: "Prodotti e Servizi",
    items: [
      {
        title: "Trattamenti",
        url: "/trattamenti",
        icon: ClipboardList,
      },
      {
        title: "Prodotti",
        url: "/prodotti",
        icon: Package,
      },
      {
        title: "Promozioni",
        url: "/promozioni",
        icon: Tag,
      },
    ],
  },
  {
    title: "Operazioni",
    items: [
      {
        title: "Acquisti / POS",
        url: "/acquisti",
        icon: ShoppingCart,
      },
      {
        title: "Ordini Fornitori",
        url: "/ordini-fornitori",
        icon: FileText,
      },
      {
        title: "Report Giornaliero",
        url: "/report-giornaliero",
        icon: FileText,
      },
      {
        title: "Report Mensile",
        url: "/report-mensile",
        icon: FileText,
      },
    ],
  },
  {
    title: "Configurazione",
    items: [
      {
        title: "Operatori",
        url: "/operatori",
        icon: UserCog,
      },
      {
        title: "Tag",
        url: "/tag",
        icon: Tag,
      },
      {
        title: "API Keys",
        url: "/api-keys",
        icon: Key,
      },
      {
        title: "Impostazioni",
        url: "/impostazioni",
        icon: Settings,
      },
    ],
  },
];

export function AppSidebar() {
  const [location] = useLocation();

  return (
    <Sidebar>
      <SidebarHeader className="p-4 border-b border-sidebar-border">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-primary flex items-center justify-center">
            <span className="text-primary-foreground font-heading font-bold text-xl">
              B
            </span>
          </div>
          <div>
            <h2 className="font-heading font-semibold text-lg text-sidebar-foreground">
              Beauty Center
            </h2>
            <p className="text-xs text-muted-foreground">Gestionale SaaS</p>
          </div>
        </div>
      </SidebarHeader>

      <SidebarContent>
        {navigationItems.map((section) => (
          <SidebarGroup key={section.title}>
            <SidebarGroupLabel className="text-xs uppercase tracking-wider text-muted-foreground px-4 py-2">
              {section.title}
            </SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {section.items.map((item) => (
                  <SidebarMenuItem key={item.title}>
                    <SidebarMenuButton
                      asChild
                      isActive={location === item.url}
                      data-testid={`nav-link-${item.url.replace(/\//g, '')}`}
                    >
                      <Link href={item.url}>
                        <item.icon className="w-5 h-5" />
                        <span>{item.title}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        ))}
      </SidebarContent>

      <SidebarFooter className="p-4 border-t border-sidebar-border">
        <div className="text-xs text-muted-foreground text-center">
          © 2024 Beauty Center
        </div>
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  );
}
