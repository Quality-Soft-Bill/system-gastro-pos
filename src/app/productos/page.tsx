"use client";
import { useConfirm } from "@/components/feedback/confirmModal";
import Spinner from "@/components/feedback/Spinner";
import BotonRestaurante from "@/components/ui/Boton";
import FormProducto from "@/features/Menu/FormProducto";
import { Producto, useProductosStore } from "@/stores/productosStore";
import React, { useState, useMemo, useEffect } from "react";
import toast from "react-hot-toast";
import ExcelUploaderModal from "@/components/modals/ExcelUploaderModal";
import { useCategoriasStore } from "@/stores/categoriasStore";
import SimpleSelect from "@/components/ui/SimpleSelect";
import SelectConSearch from "@/components/ui/SelectConSearch";
import * as XLSX from "xlsx";
import { saveAs } from "file-saver";
import { Edit, Eye } from "lucide-react";
import { FONDO, FONDO_COMPONENTES, ORANGE } from "@/styles/colors";
import { useRouter } from "next/navigation";

export default function Menu() {
  const confirm = useConfirm();
  const router = useRouter();
  const {
    traerProductos,
    traerProductosPaginados,
    traerProductosPorCodigoBarras,
    productos,
    eliminarProducto,
    traerProductoPorID,
    subirExcel,
  } = useProductosStore();
  const { categoriasNames, fetchCategoriasNames } = useCategoriasStore();
  const [progreso, setProgreso] = useState(0);
  const [tiempoRestante, setTiempoRestante] = useState<number | null>(null);
  const [exportando, setExportando] = useState(false);
  const [search, setSearch] = useState<string>("");
  const [searchCodigo, setSearchCodigo] = useState<string>("");
  const [categoriaSeleccionada, setCategoriaSeleccionada] =
    useState<string>("Todas");
  const [isFormOpen, setIsFormOpen] = useState<boolean>(false);
  const [producto, setProducto] = useState<Producto | null>(null);
  const [loading, setLoading] = useState<boolean>(false);

  // Modal Excel
  const [excelModalVisible, setExcelModalVisible] = useState(false);

  // Paginación del backend
  const [pagina, setPagina] = useState(1);
  const [limite] = useState(10);
  const [totalPaginas, setTotalPaginas] = useState(0);
  const [totalProductos, setTotalProductos] = useState(0);
  const [productosPaginados, setProductosPaginados] = useState<Producto[]>([]);

  // Cargar productos paginados cuando cambien los filtros
  useEffect(() => {
    cargarProductosPaginados();
  }, [pagina, search, searchCodigo]);

  // Reset a página 1 cuando cambien los filtros
  useEffect(() => {
    if (pagina !== 1) {
      setPagina(1);
    } else {
      cargarProductosPaginados();
    }
  }, [categoriaSeleccionada]);

  useEffect(() => {
    fetchCategoriasNames();
  }, []);

  const cargarProductosPaginados = async () => {
    let resultado = null;

    // Prioridad 1: Buscar por código de barras si hay al menos 2 caracteres
    if (searchCodigo.length >= 2) {
      resultado = await traerProductosPorCodigoBarras(searchCodigo, pagina, limite);
    } 
    // Prioridad 2: Buscar por descripción si hay al menos 2 caracteres
    else if (search.length >= 2) {
      resultado = await traerProductosPaginados(pagina, limite, search);
    }
    // Sin filtros: traer todos los productos paginados
    else if (search.length === 0 && searchCodigo.length === 0) {
      resultado = await traerProductosPaginados(pagina, limite, "");
    }
    
    if (resultado) {
      setProductosPaginados(resultado.data);
      setTotalProductos(resultado.total);
      setTotalPaginas(resultado.totalPaginas);
    }
  };

  // Filtrar productos paginados en el cliente (solo para categoría)
  const productosFiltrados = useMemo(() => {
    let filtrados = productosPaginados;

    // Los filtros por descripción (search) y código de barras (searchCodigo) 
    // ya vienen filtrados del backend, solo aplicamos el filtro de categoría

    if (categoriaSeleccionada !== "Todas") {
      filtrados = filtrados.filter(p =>
        p.categoria === categoriaSeleccionada
      );
    }

    return filtrados;
  }, [productosPaginados, categoriaSeleccionada]);

  const handleCloseForm = () => {
    setIsFormOpen(false);
    setProducto(null);
  };

  const handleOpenNuevoProducto = () => {
    setProducto(null);
    setIsFormOpen(true);
  };

  const exportExcel = async () => {
    setExportando(true);
    
    // Traer todos los productos sin paginación para exportar
    await traerProductos();
    const todosLosProductos = useProductosStore.getState().productos;
    
    const dataFinal: any[] = [];
    const cantidadTotal = todosLosProductos.length;
    const tiempoEstimadoPorProducto = 1.2; // segundos promedio por producto (ajústalo)
    const tiempoTotalEstimado = cantidadTotal * tiempoEstimadoPorProducto;

    for (let i = 0; i < cantidadTotal; i++) {
      // for (let i = 0; i < 1; i++) {
      const prod = todosLosProductos[i];

      const startTime = performance.now();

      const dataCompleta = await traerProductoPorID(prod.id, prod.tipo, false);
      let costoTotalReceta = 0;
      const ingredientes: string[] = [];

      if (dataCompleta?.receta && dataCompleta.receta.length > 0) {
        dataCompleta.receta.forEach((r: any) => {
          const ingr = r.ingrediente;
          const costoIngr = parseFloat(String(ingr.costo_unitario ?? "0"));
          const cantidad = parseFloat(String(r.cantidad_necesaria ?? "0"));
          const costoTotalIngr = costoIngr * cantidad;
          costoTotalReceta += costoTotalIngr;
          ingredientes.push(ingr.nombre);
        });
      }

      const precioVenta = parseFloat(String(dataCompleta?.precio ?? "0"));
      const ganancia = precioVenta - costoTotalReceta;

      const fila: any = {
        Nombre: dataCompleta?.nombre,
        Categoría: dataCompleta?.categoria?.nombre
          ? dataCompleta?.categoria?.nombre
          : "",
        "Precio de Venta": precioVenta,
        "Costo Total Receta": costoTotalReceta,
        "Ganancia por Producto": ganancia,
      };

      ingredientes.forEach((nombre, idx) => {
        fila[`Ingrediente ${idx + 1}`] = nombre;
      });

      dataFinal.push(fila);

      // Actualizar progreso y tiempo restante
      const progresoActual = ((i + 1) / cantidadTotal) * 100;
      const tiempoTranscurrido = (i + 1) * tiempoEstimadoPorProducto;
      const tiempoRest = tiempoTotalEstimado - tiempoTranscurrido;

      setProgreso(progresoActual);
      setTiempoRestante(Math.max(tiempoRest, 0));

      // Simulación realista de carga (puedes eliminar si tu función ya es lenta)
      const elapsed = performance.now() - startTime;
      const delay = Math.max(0, 1000 - elapsed);
      await new Promise((r) => setTimeout(r, delay));
    }
    // Generar Excel
    const worksheet = XLSX.utils.json_to_sheet(dataFinal);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Productos");

    const excelBuffer = XLSX.write(workbook, {
      bookType: "xlsx",
      type: "array",
    });
    const blob = new Blob([excelBuffer], { type: "application/octet-stream" });
    saveAs(blob, "productos.xlsx");
    toast.success("Exel generado correctamente");
    setExportando(false);
    setProgreso(100);
    setTiempoRestante(0);
  };

  const handleDeleteProducto = async (productoId: string | undefined) => {
    if (!productoId) {
      toast.error("No hay id");
      return;
    }
    const confirmado = await confirm({
      title: "¿Estás seguro de que deseas eliminar este Producto?",
      description: "Esta acción no se puede deshacer.",
      confirmText: "Eliminar",
      cancelText: "Cancelar",
    });
    if (confirmado) {
      eliminarProducto(productoId);
    }
  };

  const openProductByID = async (prod: Producto) => {
    const productoCompleto = await traerProductoPorID(prod.id, prod.tipo);

    if (productoCompleto) {
      setProducto(productoCompleto);
      setIsFormOpen(true);
    } else {
      toast.error("No se pudo cargar la informacion del producto");
    }
  };

  const handleUploadExcel = async (file: File) => {
    return subirExcel(file);
  };

  return (
    <div className="p-6 bg-gray-50 min-h-[calc(100vh-4rem)] font-lato" style={{ backgroundColor: FONDO }}>
      <header className="flex flex-col md:flex-row md:items-center justify-between mb-6 gap-4">
        <h1 className="text-2xl md:text-3xl font-semibold text-gray-900 text-center md:text-left">
          Productos
        </h1>

        <div className="flex flex-col sm:flex-row flex-wrap gap-3 w-full md:w-auto">
          <input
            type="text"
            placeholder="Buscar por descripción..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPagina(1);
            }}
            className="flex-1 border border-gray-300 rounded-full px-4 py-2 text-sm text-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-300"
          />

          <input
            type="text"
            placeholder="Buscar por código de barras..."
            value={searchCodigo}
            onChange={(e) => {
              setSearchCodigo(e.target.value);
              setPagina(1);
            }}
            className="flex-1 border border-gray-300 rounded-full px-4 py-2 text-sm text-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-300"
          />

          <SelectConSearch
            value={categoriaSeleccionada}
            onChange={(e) => {
              setCategoriaSeleccionada(e);
              setPagina(1);
            }}
            options={["Todas", ...categoriasNames]} // <-- agregamos "Todas"
          />

          <BotonRestaurante
            onClick={() => setExcelModalVisible(true)}
            label="Subir Excel"
            variacion="claro"
            className="w-full sm:w-auto"
          />

          <BotonRestaurante
            label="Nuevo Producto"
            onClick={handleOpenNuevoProducto}
            className="w-full sm:w-auto"
          />
          <BotonRestaurante
            onClick={() => exportExcel()}
            label="Exportar Excel"
            className="w-full sm:w-auto"
          />
        </div>
      </header>

      {productosFiltrados.length === 0 ? (
        <p className="text-gray-500 text-center mt-12">
          No se encontraron productos.
        </p>
      ) : (
        <>
          {/* Tabla para Desktop */}
          <div className="hidden md:block overflow-x-auto rounded-lg shadow-md border border-gray-100 mb-6" style={{ backgroundColor: FONDO_COMPONENTES }}>
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Código de Barras
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Descripción
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Precio
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Inventario
                  </th>
                  <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Acciones
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {productosFiltrados.map((prod) => (
                  <tr key={prod.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {prod.codigo_barras || '-'}
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-sm font-medium text-gray-900">{prod.nombre}</div>
                      <div className="text-sm text-gray-500 line-clamp-1">{prod.descripcion}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-green-600">
                      $ {prod.tipo === "configurable"
                        ? parseFloat(String(prod.precio_base ?? "0")).toString()
                        : parseFloat(String(prod.precio ?? "0")).toString()
                      }
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-400 text-center">
                      -
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center justify-center gap-3">
                        <button 
                          onClick={() => router.push(`/productos/${prod.id}`)} 
                          title="Ver detalle"
                          className="text-blue-500 hover:text-blue-700 transition-colors"
                        >
                          <Eye className="w-5 h-5" />
                        </button>
                        <button 
                          onClick={() => openProductByID(prod)} 
                          title="Editar producto"
                          className="text-gray-600 hover:text-gray-800 transition-colors"
                        >
                          <Edit className="w-5 h-5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Cards para Mobile */}
          <div className="md:hidden space-y-4 mb-6">
            {productosFiltrados.map((prod) => (
              <div
                key={prod.id}
                className="bg-white rounded-lg shadow-md overflow-hidden border border-gray-200"
                style={{ backgroundColor: FONDO_COMPONENTES }}
              >
                <div className="p-4 space-y-3">
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <p className="text-sm text-gray-500 font-medium mb-1">Código de Barras</p>
                      <p className="text-base font-semibold text-gray-900">{prod.codigo_barras || '-'}</p>
                    </div>
                  </div>
                  
                  <div className="border-t pt-3">
                    <p className="text-sm text-gray-500 font-medium mb-1">Descripción</p>
                    <p className="text-base font-semibold text-gray-900">{prod.nombre}</p>
                    <p className="text-sm text-gray-500 mt-1 line-clamp-2">{prod.descripcion}</p>
                  </div>
                  
                  <div className="flex justify-between items-center border-t pt-3">
                    <div>
                      <p className="text-sm text-gray-500 font-medium mb-1">Precio</p>
                      <p className="text-base font-semibold text-green-600">
                        $ {prod.tipo === "configurable"
                          ? parseFloat(String(prod.precio_base ?? "0")).toString()
                          : parseFloat(String(prod.precio ?? "0")).toString()
                        }
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500 font-medium mb-1">Inventario</p>
                      <p className="text-base text-gray-400 text-center">-</p>
                    </div>
                  </div>
                  
                  <div className="flex gap-2 pt-3 border-t">
                    <button 
                      onClick={() => router.push(`/productos/${prod.id}`)} 
                      title="Ver detalle"
                      className="flex-1 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors flex items-center justify-center gap-2"
                    >
                      <Eye className="w-4 h-4" />
                      <span className="text-sm font-medium">Ver</span>
                    </button>
                    <button 
                      onClick={() => openProductByID(prod)} 
                      title="Editar producto"
                      className="flex-1 px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors flex items-center justify-center gap-2"
                    >
                      <Edit className="w-4 h-4" />
                      <span className="text-sm font-medium">Editar</span>
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {/* Paginación */}
      {totalPaginas > 0 && (
        <div className="flex flex-col items-center gap-4 mt-6 mb-4">
          <div className="text-sm font-medium text-gray-600">
            Mostrando <span className="font-bold text-gray-800">{productosPaginados.length}</span> de <span className="font-bold text-gray-800">{totalProductos}</span> productos
          </div>
          <div className="flex flex-wrap justify-center items-center gap-2">
            {/* Primera página */}
            <button
              onClick={() => setPagina(1)}
              disabled={pagina === 1}
              className={`
                px-4 py-2 rounded-lg text-sm font-semibold transition-all duration-200 
                ${
                  pagina === 1
                    ? "bg-gray-100 text-gray-400 cursor-not-allowed opacity-50"
                    : "bg-white border-2 border-gray-300 text-gray-700 hover:border-orange-400 hover:bg-orange-50 hover:text-orange-600 hover:shadow-md hover:scale-105 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:ring-offset-2 active:scale-95"
                }
              `}
              title="Primera página"
            >
              «
            </button>

            {/* Anterior */}
            <button
              onClick={() => setPagina((p) => Math.max(p - 1, 1))}
              disabled={pagina === 1}
              className={`
                px-4 py-2 rounded-lg text-sm font-semibold transition-all duration-200
                ${
                  pagina === 1
                    ? "bg-gray-100 text-gray-400 cursor-not-allowed opacity-50"
                    : "bg-white border-2 border-gray-300 text-gray-700 hover:border-orange-400 hover:bg-orange-50 hover:text-orange-600 hover:shadow-md hover:scale-105 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:ring-offset-2 active:scale-95"
                }
              `}
              title="Página anterior"
            >
              ‹
            </button>

            {/* Páginas numeradas */}
            <div className="flex gap-1">
              {(() => {
                const pages = [];
                const maxVisible = 5;
                let startPage = Math.max(1, pagina - Math.floor(maxVisible / 2));
                let endPage = Math.min(totalPaginas, startPage + maxVisible - 1);

                if (endPage - startPage < maxVisible - 1) {
                  startPage = Math.max(1, endPage - maxVisible + 1);
                }

                // Primera página siempre visible si no está en el rango
                if (startPage > 1) {
                  pages.push(
                    <button
                      key={1}
                      onClick={() => setPagina(1)}
                      className="px-4 py-2 rounded-lg text-sm font-semibold bg-white border-2 border-gray-300 text-gray-700 hover:border-orange-400 hover:bg-orange-50 hover:text-orange-600 hover:shadow-md hover:scale-105 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:ring-offset-2 active:scale-95"
                    >
                      1
                    </button>
                  );
                  if (startPage > 2) {
                    pages.push(
                      <span key="dots1" className="px-2 py-2 text-gray-400 font-bold select-none">
                        ...
                      </span>
                    );
                  }
                }

                // Páginas del rango
                for (let i = startPage; i <= endPage; i++) {
                  pages.push(
                    <button
                      key={i}
                      onClick={() => setPagina(i)}
                      className={`
                        px-4 py-2 rounded-lg text-sm font-semibold transition-all duration-200
                        ${
                          pagina === i
                            ? "bg-gradient-to-r from-orange-500 to-orange-600 text-white shadow-lg border-2 border-orange-600 scale-110"
                            : "bg-white border-2 border-gray-300 text-gray-700 hover:border-orange-400 hover:bg-orange-50 hover:text-orange-600 hover:shadow-md hover:scale-105 active:scale-95"
                        }
                        focus:outline-none focus:ring-2 focus:ring-orange-500 focus:ring-offset-2
                      `}
                      style={pagina === i ? { backgroundColor: ORANGE } : {}}
                    >
                      {i}
                    </button>
                  );
                }

                // Última página siempre visible si no está en el rango
                if (endPage < totalPaginas) {
                  if (endPage < totalPaginas - 1) {
                    pages.push(
                      <span key="dots2" className="px-2 py-2 text-gray-400 font-bold select-none">
                        ...
                      </span>
                    );
                  }
                  pages.push(
                    <button
                      key={totalPaginas}
                      onClick={() => setPagina(totalPaginas)}
                      className="px-4 py-2 rounded-lg text-sm font-semibold bg-white border-2 border-gray-300 text-gray-700 hover:border-orange-400 hover:bg-orange-50 hover:text-orange-600 hover:shadow-md hover:scale-105 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:ring-offset-2 active:scale-95"
                    >
                      {totalPaginas}
                    </button>
                  );
                }

                return pages;
              })()}
            </div>

            {/* Siguiente */}
            <button
              onClick={() => setPagina((p) => Math.min(p + 1, totalPaginas))}
              disabled={pagina === totalPaginas}
              className={`
                px-4 py-2 rounded-lg text-sm font-semibold transition-all duration-200
                ${
                  pagina === totalPaginas
                    ? "bg-gray-100 text-gray-400 cursor-not-allowed opacity-50"
                    : "bg-white border-2 border-gray-300 text-gray-700 hover:border-orange-400 hover:bg-orange-50 hover:text-orange-600 hover:shadow-md hover:scale-105 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:ring-offset-2 active:scale-95"
                }
              `}
              title="Página siguiente"
            >
              ›
            </button>

            {/* Última página */}
            <button
              onClick={() => setPagina(totalPaginas)}
              disabled={pagina === totalPaginas}
              className={`
                px-4 py-2 rounded-lg text-sm font-semibold transition-all duration-200
                ${
                  pagina === totalPaginas
                    ? "bg-gray-100 text-gray-400 cursor-not-allowed opacity-50"
                    : "bg-white border-2 border-gray-300 text-gray-700 hover:border-orange-400 hover:bg-orange-50 hover:text-orange-600 hover:shadow-md hover:scale-105 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:ring-offset-2 active:scale-95"
                }
              `}
              title="Última página"
            >
              »
            </button>

            {/* Ir a página específica */}
            <div className="flex items-center gap-2 ml-4 bg-white border-2 border-gray-300 rounded-lg px-3 py-1.5 hover:border-orange-400 transition-colors duration-200">
              <span className="text-sm font-medium text-gray-600">Ir a:</span>
              <input
                type="number"
                min="1"
                max={totalPaginas}
                value={pagina}
                onChange={(e) => {
                  const value = parseInt(e.target.value);
                  if (value >= 1 && value <= totalPaginas) {
                    setPagina(value);
                  }
                }}
                placeholder="#"
                title="Número de página"
                className="w-14 px-2 py-1 text-sm font-semibold text-center text-gray-700 bg-transparent focus:outline-none"
              />
            </div>
          </div>
        </div>
      )}

      {loading && <Spinner />}
      {exportando && (
        <div className="fixed inset-0 backdrop-blur-md bg-white/30 dark:bg-black/20 flex items-center justify-center z-[201] transition-all">
          <div className="w-11/12 max-w-2xl bg-white rounded-2xl p-6 shadow-xl">
            <h2 className="text-lg font-semibold text-center mb-4 text-gray-800">
              Generando Excel...
            </h2>

            <div className="w-full bg-gray-200 rounded-full h-5 overflow-hidden">
              <div
                className="bg-green-600 h-5 rounded-full transition-all duration-300"
                style={{ width: `${progreso}%` }}
              />
            </div>

            <p className="text-center text-gray-600 mt-3 text-sm">
              {progreso.toFixed(0)}% completado
              {tiempoRestante !== null &&
                ` — Tiempo restante estimado: ${tiempoRestante.toFixed(1)}s`}
            </p>
          </div>
        </div>
      )}

      <FormProducto
        isOpen={isFormOpen}
        onClose={handleCloseForm}
        producto={producto}
      />
      <ExcelUploaderModal
        isOpen={excelModalVisible}
        onClose={() => setExcelModalVisible(false)}
        onUpload={handleUploadExcel}
        loading={loading}
        title="Importar Productos desde Excel"
        description="Sube un archivo de Excel para agregar o actualizar tus productos y sus recetas de forma masiva. Asegúrate de usar la plantilla correcta."
        templatePath="/plantilla_productos.xlsx"
      />
    </div>
  );
}
