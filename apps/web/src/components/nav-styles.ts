/** Classes for a link in the side menu of the school and admin areas. */
export function navLinkClass(active: boolean): string {
  return `group flex shrink-0 items-center gap-2.5 rounded-xl px-3 py-2.5 transition-all duration-200 ${
    active
      ? 'bg-gradient-to-r from-brand-blue to-brand-purple font-semibold text-white shadow-md shadow-brand-blue/25'
      : 'text-slate-600 hover:bg-brand-blue/5 hover:text-brand-blue'
  }`;
}

export function navIconClass(active: boolean): string {
  return `size-4 transition-transform duration-200 ${active ? '' : 'group-hover:scale-110'}`;
}
