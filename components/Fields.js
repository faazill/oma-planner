export function Field({label,...props}){return <label>{label}<input required {...props}/></label>}
export function NumberField(props){return <Field type="number" min="0" max="1000000000000" step="any" {...props}/>}
export function Save({busy,error,label}){return <div className="save">{error&&<p role="alert" className="warning">{error}</p>}<button className="btn" disabled={busy}>{busy?'Saving…':label}</button></div>}
