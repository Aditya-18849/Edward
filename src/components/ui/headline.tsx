type Props = { lines: string[]; id?: string; as?: "h2" | "p"; className?: string };

export function Headline({ lines, id, as: Tag = "h2", className = "" }: Props) {
  return (
    <Tag id={id} data-reveal="lines" className={`display h2 ${className}`}>
      {lines.map((line) => (
        <span key={line} className="line"><span>{line} </span></span>
      ))}
    </Tag>
  );
}
