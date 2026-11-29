// Render Unicode text with the browser's font, then embed each page in a PDF.
export async function downloadPlan(lines){
 const pages=[];let canvas,ctx,y;
 function page(){canvas=document.createElement('canvas');canvas.width=1240;canvas.height=1754;ctx=canvas.getContext('2d');ctx.fillStyle='white';ctx.fillRect(0,0,1240,1754);ctx.fillStyle='#14223e';ctx.font='28px Inter, Arial';y=100;pages.push(canvas)}
 page();
 for(const line of lines){let text='';for(const word of String(line).split(/\s+/)){if(ctx.measureText(text+' '+word).width>1070&&text){ctx.fillText(text,76,y);y+=42;if(y>1640)page();text=''}text+=(text?' ':'')+word}ctx.fillText(text,76,y);y+=56;if(y>1640)page()}
 const chunks=[],offsets=[0];let size=0;
 const put=x=>{const data=typeof x==='string'?new TextEncoder().encode(x):x;chunks.push(data);size+=data.length};
 const object=(id,body)=>{offsets[id]=size;put(id+' 0 obj\n');body();put('\nendobj\n')};
 put('%PDF-1.4\n');object(1,()=>put('<< /Type /Catalog /Pages 2 0 R >>'));object(2,()=>put('<< /Type /Pages /Count '+pages.length+' /Kids ['+pages.map((_,i)=>(3+3*i)+' 0 R').join(' ')+'] >>'));
 pages.forEach((c,i)=>{const n=3+3*i;const bytes=Uint8Array.from(atob(c.toDataURL('image/jpeg',.9).split(',')[1]),v=>v.charCodeAt(0));object(n,()=>put('<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /XObject << /Img '+(n+1)+' 0 R >> >> /Contents '+(n+2)+' 0 R >>'));object(n+1,()=>{put('<< /Type /XObject /Subtype /Image /Width 1240 /Height 1754 /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length '+bytes.length+' >>\nstream\n');put(bytes);put('\nendstream')});const draw='q 595 0 0 842 0 0 cm /Img Do Q';object(n+2,()=>put('<< /Length '+draw.length+' >>\nstream\n'+draw+'\nendstream'))});
 const start=size;put('xref\n0 '+offsets.length+'\n0000000000 65535 f \n');offsets.slice(1).forEach(o=>put(String(o).padStart(10,'0')+' 00000 n \n'));put('trailer\n<< /Size '+offsets.length+' /Root 1 0 R >>\nstartxref\n'+start+'\n%%EOF');const url=URL.createObjectURL(new Blob(chunks,{type:'application/pdf'}));const link=document.createElement('a');link.href=url;link.download='OMA-monthly-plan.pdf';link.click();setTimeout(()=>URL.revokeObjectURL(url),3000)
}
