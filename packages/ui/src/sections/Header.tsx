'use client';
import React, { useState, useEffect } from 'react';
import { ShoppingBag, Search, Menu, User } from 'lucide-react';

interface NavLink {
  label: string;
  href: string;
}

interface HeaderProps {
  settings: {
    announcement?: string;
    logoText?: string;
    showSearch?: boolean;
    showAccount?: boolean;
    showCart?: boolean;
    navLinks?: NavLink[];
    menuId?: string;
  };
}

const defaultNavLinks: NavLink[] = [
  { label: 'Início', href: '/' },
  { label: 'Coleções', href: '/collections' },
  { label: 'Sobre', href: '/about' },
  { label: 'Contato', href: '/contact' },
];

export const Header: React.FC<HeaderProps> = ({ settings }) => {
  const logoText = settings.logoText || 'STORE NAME';
  const announcement = settings.announcement || '';
  const [navLinks, setNavLinks] = useState<NavLink[]>(settings.navLinks && settings.navLinks.length > 0 ? settings.navLinks : defaultNavLinks);

  useEffect(() => {
    // If a dynamic menu is selected instead of manual manual links
    if (settings.menuId) {
      fetch(`http://localhost:3001/v1/storefront/menus/${settings.menuId}`)
        .then(res => res.json())
        .then(data => {
           if (data && data.items) {
             setNavLinks(data.items.map((i: any) => ({ label: i.label, href: i.href })));
           }
        })
        .catch(err => console.error("Error loading dynamic menu:", err));
    } else {
        setNavLinks(settings.navLinks && settings.navLinks.length > 0 ? settings.navLinks : defaultNavLinks);
    }
  }, [settings.menuId, settings.navLinks]);

  return (
    <header style={{ width: '100%' }}>
      {/* Announcement Bar */}
      {announcement && (
        <div style={{
          backgroundColor: '#000',
          color: '#fff',
          fontSize: '10px',
          fontWeight: 700,
          padding: '8px 0',
          textAlign: 'center',
          textTransform: 'uppercase',
          letterSpacing: '0.2em',
        }}>
          {announcement}
        </div>
      )}

      <nav style={{
        backgroundColor: '#fff',
        borderBottom: '1px solid #f3f4f6',
      }}>
        <div style={{
          maxWidth: '1280px',
          margin: '0 auto',
          padding: '0 24px',
        }}>
          <div style={{
            display: 'flex',
            height: '64px',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}>
            {/* Logo */}
            <div style={{ flex: '0 0 auto', minWidth: '120px' }}>
              <a href="#" style={{
                fontSize: '20px',
                fontWeight: 900,
                letterSpacing: '-0.05em',
                color: '#000',
                textDecoration: 'none',
              }}>
                {logoText}
              </a>
            </div>

            {/* Desktop Navigation */}
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '32px',
              flex: '1 1 auto',
              justifyContent: 'center',
            }}>
              {navLinks.map((link, idx) => (
                <a key={idx} href={link.href} style={{
                  fontSize: '12px',
                  fontWeight: 700,
                  textTransform: 'uppercase',
                  letterSpacing: '0.05em',
                  color: '#111827',
                  textDecoration: 'none',
                  whiteSpace: 'nowrap',
                }}>
                  {link.label}
                </a>
              ))}
            </div>

            {/* Actions Icons */}
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '20px',
              flex: '0 0 auto',
              minWidth: '100px',
              justifyContent: 'flex-end',
            }}>
              {settings.showSearch !== false && (
                <button style={{ color: '#9ca3af', background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}>
                  <Search size={18} />
                </button>
              )}
              {settings.showAccount !== false && (
                <button style={{ color: '#9ca3af', background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}>
                  <User size={18} />
                </button>
              )}
              {settings.showCart !== false && (
                <button style={{ display: 'flex', alignItems: 'center', gap: '4px', color: '#9ca3af', background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}>
                  <ShoppingBag size={18} />
                  <span style={{ fontSize: '12px', fontWeight: 700, color: '#111827' }}>0</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </nav>
    </header>
  );
};
