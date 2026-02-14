// ABSOLUTE FINAL - Perfect Dashboard Components
import React from 'react';

// Button - Perfect
export const Button = ({ variant = 'primary', size = 'md', onClick, disabled, children }) => {
  const styles = {
    base: {
      fontWeight: '600',
      borderRadius: '8px',
      border: 'none',
      cursor: disabled ? 'not-allowed' : 'pointer',
      transition: 'all 0.2s',
      fontFamily: 'inherit',
      boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
      display: 'inline-block'
    },
    primary: { background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', color: 'white' },
    secondary: { background: '#6B7280', color: 'white' },
    danger: { background: '#EF4444', color: 'white' },
    ghost: { backgroundColor: 'transparent', border: '2px solid #667eea', color: '#667eea', boxShadow: 'none' },
    sm: { padding: '6px 12px', fontSize: '13px' },
    md: { padding: '10px 20px', fontSize: '15px' },
    lg: { padding: '12px 28px', fontSize: '17px' }
  };
  
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      style={{ ...styles.base, ...styles[variant], ...styles[size], opacity: disabled ? 0.5 : 1 }}
      onMouseEnter={(e) => !disabled && (e.currentTarget.style.transform = 'translateY(-1px)')}
      onMouseLeave={(e) => !disabled && (e.currentTarget.style.transform = 'translateY(0)')}
    >
      {children}
    </button>
  );
};

// Card - Compact & Clean
export const Card = ({ title, subtitle, children }) => (
  <div style={{
    backgroundColor: 'white',
    borderRadius: '12px',
    boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
    overflow: 'hidden',
    marginBottom: '20px',
    width: '100%',
    maxWidth: '600px'
  }}>
    {(title || subtitle) && (
      <div style={{
        padding: '14px 18px',
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
      }}>
        {title && <h3 style={{ fontSize: '17px', fontWeight: 'bold', margin: '0 0 4px 0', color: 'white' }}>{title}</h3>}
        {subtitle && <p style={{ fontSize: '13px', color: 'rgba(255,255,255,0.9)', margin: 0 }}>{subtitle}</p>}
      </div>
    )}
    <div style={{ padding: '18px' }}>{children}</div>
  </div>
);

// Input
export const Input = ({ type = 'text', placeholder, value, onChange, disabled, label }) => (
  <div style={{ marginBottom: '16px' }}>
    {label && <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', color: '#374151', marginBottom: '6px' }}>{label}</label>}
    <input
      type={type}
      placeholder={placeholder}
      value={value}
      onChange={onChange}
      disabled={disabled}
      style={{
        width: '100%',
        padding: '10px 14px',
        border: '1px solid #D1D5DB',
        borderRadius: '8px',
        fontSize: '14px',
        fontFamily: 'inherit',
        boxSizing: 'border-box'
      }}
    />
  </div>
);

// Table
export const Table = ({ columns, data }) => {
  if (!columns || !data) return null;
  return (
    <div style={{ overflowX: 'auto', borderRadius: '10px', border: '1px solid #E5E7EB', maxWidth: '100%' }}>
      <table style={{ width: '100%', borderCollapse: 'collapse' }}>
        <thead style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' }}>
          <tr>
            {columns.map((col, idx) => (
              <th key={idx} style={{ padding: '12px 16px', textAlign: 'left', fontSize: '12px', fontWeight: 'bold', color: 'white' }}>
                {col.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody style={{ backgroundColor: 'white' }}>
          {data.map((row, rowIdx) => (
            <tr key={rowIdx} style={{ borderBottom: rowIdx !== data.length - 1 ? '1px solid #F3F4F6' : 'none' }}>
              {columns.map((col, colIdx) => (
                <td key={colIdx} style={{ padding: '12px 16px', fontSize: '14px', color: '#111827' }}>
                  {row[col.key]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

// Modal
export const Modal = ({ isOpen, onClose, title, children }) => {
  if (!isOpen) return null;
  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px' }}>
      <div onClick={onClose} style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.5)' }}></div>
      <div style={{ position: 'relative', backgroundColor: 'white', borderRadius: '16px', maxWidth: '500px', width: '100%', boxShadow: '0 20px 40px rgba(0,0,0,0.2)' }}>
        <div style={{ padding: '18px 22px', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', color: 'white' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h2 style={{ fontSize: '19px', fontWeight: 'bold', margin: 0 }}>{title}</h2>
            <button onClick={onClose} style={{ background: 'none', border: 'none', color: 'white', fontSize: '24px', cursor: 'pointer', lineHeight: 1 }}>×</button>
          </div>
        </div>
        <div style={{ padding: '22px' }}>{children}</div>
      </div>
    </div>
  );
};

// Sidebar - FIXED WIDTH, Does NOT Take Full Height
export const Sidebar = ({ items, collapsed }) => (
  <div style={{
    width: collapsed ? '60px' : '180px',
    minWidth: collapsed ? '60px' : '180px',
    background: 'linear-gradient(180deg, #1F2937 0%, #111827 100%)',
    color: 'white',
    padding: '12px 8px',
    flexShrink: 0,
    overflowY: 'auto',
    height: '100%'  // Takes available height ONLY
  }}>
    {items && items.map((item, idx) => (
      <a
        key={idx}
        href={item.href || '#'}
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '10px',
          padding: '10px 12px',
          borderRadius: '6px',
          marginBottom: '4px',
          textDecoration: 'none',
          color: 'rgba(255,255,255,0.9)',
          fontSize: '14px',
          fontWeight: '500',
          transition: 'background 0.2s'
        }}
        onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'rgba(99, 102, 241, 0.2)'}
        onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
      >
        {item.icon && <span style={{ fontSize: '18px', flexShrink: 0 }}>{item.icon}</span>}
        {!collapsed && <span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{item.label}</span>}
      </a>
    ))}
  </div>
);

// Navbar - COMPACT, Does NOT Take Full Width When In Dashboard
export const Navbar = ({ title, links }) => (
  <nav style={{
    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    color: 'white',
    padding: '12px 24px',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
    flexShrink: 0,
    width: '100%'
  }}>
    <h1 style={{ fontSize: '19px', fontWeight: 'bold', margin: 0 }}>{title}</h1>
    {links && links.length > 0 && (
      <div style={{ display: 'flex', gap: '20px' }}>
        {links.map((link, idx) => (
          <a key={idx} href={link.href || '#'} style={{ color: 'white', textDecoration: 'none', fontSize: '14px', fontWeight: '500' }}>
            {link.label}
          </a>
        ))}
      </div>
    )}
  </nav>
);

// Chart - Compact
export const Chart = ({ data, title }) => {
  if (!data || !data.labels || !data.datasets) {
    return <div style={{ padding: '24px', textAlign: 'center', color: '#9CA3AF', fontSize: '14px' }}>No chart data</div>;
  }
  
  const maxValue = Math.max(...data.datasets[0].values);
  const colors = ['#667eea', '#764ba2', '#EC4899', '#10B981', '#F59E0B'];
  
  return (
    <div style={{ padding: '16px', background: 'linear-gradient(135deg, #F9FAFB 0%, #EFF6FF 100%)', borderRadius: '10px', maxWidth: '500px' }}>
      {title && <h4 style={{ fontSize: '16px', fontWeight: 'bold', marginBottom: '12px', color: '#111827' }}>{title}</h4>}
      <div style={{ display: 'flex', alignItems: 'flex-end', gap: '10px', height: '150px', backgroundColor: 'white', borderRadius: '8px', padding: '12px' }}>
        {data.labels.map((label, idx) => {
          const value = data.datasets[0].values[idx];
          const height = (value / maxValue) * 100;
          return (
            <div key={idx} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '6px', maxWidth: '80px' }}>
              <div style={{
                width: '100%',
                height: `${height}%`,
                background: colors[idx % colors.length],
                borderRadius: '4px 4px 0 0',
                minHeight: '16px',
                position: 'relative'
              }}>
                <div style={{
                  position: 'absolute',
                  top: '-18px',
                  left: '50%',
                  transform: 'translateX(-50%)',
                  fontSize: '11px',
                  fontWeight: 'bold',
                  color: '#374151',
                  whiteSpace: 'nowrap'
                }}>{value}</div>
              </div>
              <span style={{ fontSize: '10px', fontWeight: '600', color: '#6B7280', textAlign: 'center' }}>{label}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default { Button, Card, Input, Table, Modal, Sidebar, Navbar, Chart };