export default function Loading() {
  return <main className="section-shell" aria-busy="true" aria-label="Loading MYA"><div style={{ paddingBlock: 70 }}><div className="skeleton" style={{ width: "45%", height: 18, marginBottom: 25 }} /><div className="skeleton" style={{ width: "75%", height: 60, marginBottom: 20 }} /><div className="skeleton" style={{ width: "60%", height: 20, marginBottom: 35 }} /><div className="skeleton" style={{ width: "100%", height: 64 }} /></div></main>;
}
