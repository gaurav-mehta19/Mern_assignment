const Badge = ({ type, value }) => {
  const getClass = () => {
    if (type === 'role') {
      switch (value) {
        case 'admin': return 'badge badge-admin';
        case 'manager': return 'badge badge-manager';
        default: return 'badge badge-user-role';
      }
    }
    if (type === 'status') {
      return value ? 'badge badge-active' : 'badge badge-inactive';
    }
    return 'badge';
  };

  const getLabel = () => {
    if (type === 'status') return value ? 'Active' : 'Inactive';
    return value ? value.charAt(0).toUpperCase() + value.slice(1) : '';
  };

  return <span className={getClass()}>{getLabel()}</span>;
};

export default Badge;
