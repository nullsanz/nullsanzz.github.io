import {
  Award,
  Cpu,
  Film,
  Mail,
  Rocket,
  Terminal,
  User,
  Workflow,
} from 'lucide-react';
import type { ZoneId } from '../data/portfolioData';

export function ZoneIcon({
  zoneId,
  className = 'w-4 h-4 shrink-0',
}: {
  zoneId: ZoneId;
  className?: string;
}) {
  switch (zoneId) {
    case 'about':
      return <User className={className} />;
    case 'process':
      return <Workflow className={className} />;
    case 'skills':
      return <Cpu className={className} />;
    case 'projects':
      return <Rocket className={className} />;
    case 'multimedia':
      return <Film className={className} />;
    case 'certificates':
      return <Award className={className} />;
    case 'terminal':
      return <Terminal className={className} />;
    case 'contact':
      return <Mail className={className} />;
  }
}
