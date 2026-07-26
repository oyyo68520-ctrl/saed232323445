import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Users } from 'lucide-react';

const VisitorCounter = () => {
  const [count, setCount] = useState<number | null>(null);
  const isAdmin = new URLSearchParams(window.location.search).has('admin');

  useEffect(() => {
    // Always record the visit
    supabase.from('page_visits').insert({ page: '/' });

    // Only fetch count if admin
    if (isAdmin) {
      supabase
        .from('page_visits')
        .select('*', { count: 'exact', head: true })
        .then(({ count: totalCount }) => setCount(totalCount));
    }
  }, [isAdmin]);

  if (!isAdmin || count === null) return null;

  return (
    <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-primary/10 text-primary text-xs font-semibold">
      <Users className="w-3.5 h-3.5" />
      <span>{count.toLocaleString('ar-SA')} زيارة</span>
    </div>
  );
};

export default VisitorCounter;
