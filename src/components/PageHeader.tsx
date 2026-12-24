import { useTheme } from "../hooks/useTheme";

export function PageHeader({ title }: { title: string }) {
  const { theme, toggle } = useTheme();
  const dark = theme === "dark";
  return (
    <div className="title-row">
      <h1 className="page-title">{title}</h1>
      <button
        type="button"
        className="theme-btn"
        onClick={toggle}
        aria-label={dark ? "Ganti ke mode terang" : "Ganti ke mode gelap"}
        title={dark ? "Mode terang" : "Mode gelap"}
      >
        <i className={`ti ${dark ? "ti-sun" : "ti-moon"}`}></i>
      </button>
    </div>
  );
}
