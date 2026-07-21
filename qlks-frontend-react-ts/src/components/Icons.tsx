import { 
  LayoutDashboard, 
  User, 
  Bed, 
  Key, 
  LogOut, 
  Plus, 
  Edit, 
  Trash2, 
  Lock, 
  Unlock, 
  Filter, 
  Search, 
  Check, 
  Info, 
  Bell, 
  HandPlatter, 
  BarChart3,
  Crown,
  Eraser
} from "lucide-react";
import type { LucideProps } from "lucide-react";

export function IconDashboard(props: LucideProps) {
  return <LayoutDashboard size={20} {...props} />;
}

export function IconUser(props: LucideProps) {
  return <User size={20} {...props} />;
}

export function IconRoom(props: LucideProps) {
  return <Bed size={20} {...props} />;
}

export function IconBed(props: LucideProps) {
  return <Bed size={20} {...props} />;
}

export function IconKey(props: LucideProps) {
  return <Key size={20} {...props} />;
}

export function IconLogout(props: LucideProps) {
  return <LogOut size={20} {...props} />;
}

export function IconPlus(props: LucideProps) {
  return <Plus size={20} {...props} />;
}

export function IconEdit(props: LucideProps) {
  return <Edit size={16} {...props} />;
}

export function IconTrash(props: LucideProps) {
  return <Trash2 size={16} {...props} />;
}

export function IconLock(props: LucideProps) {
  return <Lock size={16} {...props} />;
}

export function IconUnlock(props: LucideProps) {
  return <Unlock size={16} {...props} />;
}

export function IconFilter(props: LucideProps) {
  return <Filter size={18} {...props} />;
}

export function IconSearch(props: LucideProps) {
  return <Search size={18} {...props} />;
}

export function IconCheck(props: LucideProps) {
  return <Check size={20} {...props} />;
}

export function IconInfo(props: LucideProps) {
  return <Info size={20} {...props} />;
}

export function IconBell(props: LucideProps) {
  return <Bell size={20} {...props} />;
}

export function IconServices(props: LucideProps) {
  return <HandPlatter size={20} {...props} />;
}

export function IconStats(props: LucideProps) {
  return <BarChart3 size={20} {...props} />;
}

export function IconCrown(props: LucideProps) {
  return <Crown size={24} {...props} />;
}

export function IconMop(props: LucideProps) {
  return <Eraser size={20} {...props} />;
}
