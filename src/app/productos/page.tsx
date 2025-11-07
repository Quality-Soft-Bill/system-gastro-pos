"use client";
import { useConfirm } from "@/components/feedback/confirmModal";
import Spinner from "@/components/feedback/Spinner";
import BotonRestaurante from "@/components/ui/Boton";
import Pagination from "@/components/ui/Pagination";
import BackButton from "@/components/ui/BackButton";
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
    setLoading(true);
    let resultado = null;

    try {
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
    } finally {
      setLoading(false);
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
      {/* Botón volver al dashboard */}
      <BackButton route="/dashboard" text="Volver al Dashboard" className="mb-4" />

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
            className="flex-1 rounded-full px-4 py-2 text-sm text-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-300"
            style={{ border: `1px solid ${ORANGE}` }}
          />

          <input
            type="text"
            placeholder="Buscar por código de barras..."
            value={searchCodigo}
            onChange={(e) => {
              setSearchCodigo(e.target.value);
              setPagina(1);
            }}
            className="flex-1 rounded-full px-4 py-2 text-sm text-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-300"
            style={{ border: `1px solid ${ORANGE}` }}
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
              <thead className="table-header-primary">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider">
                    Código de Barras
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider">
                    Descripción
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider">
                    Precio
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider">
                    Inventario
                  </th>
                  <th className="px-6 py-3 text-center text-xs font-medium uppercase tracking-wider">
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
                          className="action-button action-button-view"
                        >
                          <Eye className="w-5 h-5" />
                        </button>
                        <button 
                          onClick={() => openProductByID(prod)} 
                          title="Editar producto"
                          className="action-button action-button-edit"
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
                      className="mobile-action-button mobile-action-button-view"
                    >
                      <Eye className="w-4 h-4" />
                      <span className="text-sm font-medium">Ver</span>
                    </button>
                    <button 
                      onClick={() => openProductByID(prod)} 
                      title="Editar producto"
                      className="mobile-action-button mobile-action-button-edit"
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
        <Pagination
          currentPage={pagina}
          totalPages={totalPaginas}
          totalItems={totalProductos}
          itemsPerPage={limite}
          onPageChange={setPagina}
          loading={loading}
          variant="full"
          showPageNumbers={true}
          showFirstLast={true}
          showPageJump={true}
        />
      )}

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
