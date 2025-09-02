"use client";

import Spinner from "@/components/feedback/Spinner";
import BotonRestaurante from "@/components/ui/Boton";
import DatePickerInput from "@/components/ui/DatePickerInput";
import { usePedidosStore } from "@/stores/pedidosStore";
import { useEffect, useMemo, useState } from "react";
import "react-datepicker/dist/react-datepicker.css";
import PedidoCard from "@/features/pedidos/PedidoCard";
import PedidoDetalles from "@/features/pedidos/PedidoDetalles";
import { IPedidos } from "@/types/models";

export default function Pedidos() {
  const { loading, pedidos, traerPedidos } = usePedidosStore();
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const perPage = 6;
  const [fechaInicio, setFechaInicio] = useState<string>("");
  const [fechaFin, setFechaFin] = useState<string>("");
  const [selectedPedido, setSelectedPedido] = useState<IPedidos | null>(null);

  useEffect(() => {
    traerPedidos();
  }, []);

  const handleCardClick = (pedido: IPedidos) => {
    setSelectedPedido(pedido);
  };

  const handleBackToList = () => {
    setSelectedPedido(null);
  };

  const pedidosFiltrados = useMemo(() => {
    return pedidos
      .filter((p) => p.id.includes(search))
      .filter((p) => {
        if (!fechaInicio && !fechaFin) return true;
        const fecha = new Date(p.created_at);
        return (
          (!fechaInicio || fecha >= new Date(fechaInicio)) &&
          (!fechaFin || fecha <= new Date(fechaFin))
        );
      });
  }, [pedidos, search, fechaInicio, fechaFin]);

  const paginados = useMemo(() => {
    const start = (page - 1) * perPage;
    return pedidosFiltrados.slice(start, start + perPage);
  }, [pedidosFiltrados, page]);

  return (
    <div className="p-6 bg-white min-h-[calc(100vh-4rem)] text-gray-800">
      <div className="flex flex-col md:flex-row justify-between items-center mb-6 gap-4">
        <h1 className="text-3xl font-semibold text-gray-900 mb-4 md:mb-0">
          Pedidos
        </h1>

        {selectedPedido && (
          <BotonRestaurante label="Volver a la lista" onClick={handleBackToList} />
        )}

        <div className="flex flex-wrap gap-3">
          <div className="flex gap-4 w-full sm:w-auto">
            <input
              type="text"
              placeholder="Buscar cliente o ID"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="flex-1 border border-gray-300 h-10 mt-5 rounded-full px-4 py-2 text-sm text-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-300"
            />
          </div>

          <div className="flex flex-col">
            <p className="text-xs text-gray-500 mb-1">Fecha inicio</p>
            <DatePickerInput value={fechaInicio} onChange={setFechaInicio} />
          </div>

          <div className="flex flex-col">
            <p className="text-xs text-gray-500 mb-1">Fecha fin</p>
            <DatePickerInput value={fechaFin} onChange={setFechaFin} />
          </div>
        </div>
      </div>

      {loading && <Spinner />}
      {!loading && (
        <>
          {selectedPedido ? (
            <PedidoDetalles pedido={selectedPedido} />
          ) : (
            <>
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {paginados.map((pedido) => (
                  <PedidoCard key={pedido.id} pedido={pedido} onClick={() => handleCardClick(pedido)} />
                ))}
              </div>

              <div className="flex justify-center mt-8 gap-4 items-center">
                <BotonRestaurante
                  label="Anterior"
                  onClick={() => setPage((p) => Math.max(p - 1, 1))}
                />

                <span className="text-sm text-gray-600 font-medium">
                  Página {page}
                </span>
                <BotonRestaurante
                  label="Siguiente"
                  onClick={() => setPage((p) => p + 1)}
                />
              </div>
            </>
          )}
        </>
      )}
    </div>
  );
}





// "use client";

// import Spinner from "@/components/feedback/Spinner";
// import BotonRestaurante from "@/components/ui/Boton";
// import DatePickerInput from "@/components/ui/DatePickerInput";
// import InputField from "@/components/ui/InputField";
// import PedidoCard from "@/features/pedidos/PedidoCard";
// import { usePedidosStore } from "@/stores/pedidosStore";
// import { useEffect, useMemo, useState } from "react";
// import DatePicker from "react-datepicker";
// import "react-datepicker/dist/react-datepicker.css";

// export default function Pedidos() {
//   const { loading, pedidos, traerPedidos } = usePedidosStore();
//   const [search, setSearch] = useState("");
//   const [page, setPage] = useState(1);
//   const perPage = 6;
//   const [fechaInicio, setFechaInicio] = useState("");
//   const [fechaFin, setFechaFin] = useState("");

//   useEffect(() => {
//     traerPedidos();
//   }, []);

//   const pedidosFiltrados = useMemo(() => {
//     return pedidos
//       .filter((p) => p.id.includes(search))
//       .filter((p) => {
//         if (!fechaInicio && !fechaFin) return true;
//         const fecha = new Date(p.created_at);
//         return (
//           (!fechaInicio || fecha >= new Date(fechaInicio)) &&
//           (!fechaFin || fecha <= new Date(fechaFin))
//         );
//       });
//   }, [pedidos, search, fechaInicio, fechaFin]);

//   const paginados = useMemo(() => {
//     const start = (page - 1) * perPage;
//     return pedidosFiltrados.slice(start, start + perPage);
//   }, [pedidosFiltrados, page]);

//   return (
//     <div className="p-6 bg-white min-h-[calc(100vh-4rem)] text-gray-800">
//       <div className="flex flex-col md:flex-row justify-between items-center mb-6 gap-4">
//         <h1 className="text-3xl font-semibold text-gray-900 mb-4 md:mb-0">
//           Pedidos
//         </h1>

//         <div className="flex flex-wrap gap-3">
//           <div className="flex gap-4 w-full sm:w-auto">
//             <input
//               type="text"
//               placeholder="Buscar cliente o ID"
//               value={search}
//               onChange={(e) => setSearch(e.target.value)}
//               className="flex-1 border border-gray-300 h-10 mt-5 rounded-full px-4 py-2 text-sm text-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-300"
//             />
//           </div>

//           <div className="flex flex-col">
//             <p className="text-xs text-gray-500 mb-1">Fecha inicio</p>
//             <DatePickerInput value={fechaInicio} onChange={setFechaInicio} />
//           </div>

//           <div className="flex flex-col">
//             <p className="text-xs text-gray-500 mb-1">Fecha fin</p>
//             <DatePickerInput value={fechaFin} onChange={setFechaFin} />
//           </div>
//         </div>
//       </div>

//       {loading && <Spinner />}
//       {!loading && (
//         <>
//           <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
//             {paginados.map((pedido) => (
//               <PedidoCard key={pedido.id} pedido={pedido} />
//             ))}
//           </div>

//           <div className="flex justify-center mt-8 gap-4 items-center">
//             <BotonRestaurante
//               label="Anterior"
//               onClick={() => setPage((p) => Math.max(p - 1, 1))}
//             />

//             <span className="text-sm text-gray-600 font-medium">
//               Página {page}
//             </span>
//             <BotonRestaurante
//               label="Siguiente"
//               onClick={() => setPage((p) => p + 1)}
//             />
//           </div>
//         </>
//       )}
//     </div>
//   );
// }
