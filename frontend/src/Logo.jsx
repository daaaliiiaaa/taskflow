function Logo({ size = 28 }) {
  return (
    <span className="brand">
      <img src="/mark.svg" alt="" width={size} height={size} />
      <span className="brand-name">TaskFlow</span>
    </span>
  );
}

export default Logo;
