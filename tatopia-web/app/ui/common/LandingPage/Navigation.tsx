import React from 'react';
import { motion } from 'framer-motion';
import { GraduationCap, Users, Bot, Layout } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { cn } from 'utils/cn';  

const navItems = [
  { icon: GraduationCap, label: 'Students', side: 'left', path: '/student-login' },
  { icon: Users, label: 'Professors', side: 'left', path: '/professor-login' },
  { icon: Bot, label: 'AI Models', side: 'right', path: '#' },
  { icon: Layout, label: 'Dashboard', side: 'right', path: '#' },
];

export const Navigation = () => {
  return (
    <div className="fixed top-0 w-full flex justify-between p-6 z-50">
      <div className="flex gap-6">
        {navItems
          .filter((item) => item.side === 'left')
          .map((item) => (
            <NavItem key={item.label} icon={item.icon} label={item.label} path={item.path} />
          ))}
      </div>
      <div className="flex gap-6">
        {navItems
          .filter((item) => item.side === 'right')
          .map((item) => (
            <NavItem key={item.label} icon={item.icon} label={item.label} path={item.path} />
          ))}
      </div>
    </div>
  );
};

const NavItem = ({
  icon: Icon,
  label,
  path,
}: {
  icon: typeof GraduationCap;
  label: string;
  path: string;
}) => {
  const navigate = useNavigate();

  return (
    <motion.button
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.95 }}
      onClick={() => navigate(path)}
      className={cn(
        'flex items-center gap-2 px-4 py-2 rounded-lg',
        'bg-white/5 backdrop-blur-md border border-purple-500/20',
        'text-white hover:bg-purple-500/10 hover:border-purple-400/30 transition-all duration-300',
        'shadow-glow-sm hover:shadow-glow'
      )}
    >
      <Icon className="w-5 h-5 text-purple-400" />
      <span className="font-medium">{label}</span>
    </motion.button>
  );
};