// import { useState } from "react";

// export function TestPrint() {
//   const [pdfFile, setPdfFile] = useState<File | null>(null);

//   const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
//     const file = e.target.files?.[0];
//     if (file && file.type === "application/pdf") {
//       setPdfFile(file);
//     } else {
//       alert("Por favor selecciona un archivo PDF válido.");
//     }
//   };

//   const handlePrint = () => {
//     console.log(":Click");
//     if (!pdfFile) {
//       alert("Selecciona primero un PDF.");
//       return;
//     }

//     const url = URL.createObjectURL(pdfFile);
//     const newWindow = window.open(url, "_blank");
//     if (newWindow) {
//       newWindow.onload = () => {
//         newWindow.focus();
//         newWindow.print();
//       };
//     } else {
//       alert(
//         "No se pudo abrir la ventana de impresión. Revisa que tu navegador permita pop-ups."
//       );
//     }
//   };

//   return (
//     <div className="flex flex-col gap-4">
//       <input type="file" accept="application/pdf" onChange={handleFileChange} />
//       <button
//         onClick={handlePrint}
//         className="px-4 py-2 bg-blue-600 text-white rounded"
//       >
//         Imprimir PDF
//       </button>
//     </div>
//   );
// }
