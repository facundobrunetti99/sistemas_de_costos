"use client";

import { useMemo, useState } from "react";

type SectionId =
  | "dashboard"
  | "costos"
  | "productos"
  | "analisis"
  | "presupuestos"
  | "reportes";

type Product = {
  id: string;
  name: string;
  family: "Libreria" | "Imprenta";
  monthlyUnits: number;
  productionHours: number;
  salePrice: number;
};

type CostEntry = {
  id: number;
  concept: string;
  totalAmount: number;
  quantity: number;
  unitLabel: string;
  economicType: "Costo" | "Gasto";
  behavior: "Fijo" | "Variable";
  traceability: "Directo" | "Indirecto" | "No aplica";
  component:
    | "Materia prima"
    | "Mano de obra directa"
    | "CIF"
    | "Administracion"
    | "Comercializacion"
    | "Financiero";
  productId: string;
};

type BudgetInput = {
  productId: string;
  units: number;
  desiredMargin: number;
  extraCosts: number;
};

const sections: Array<{ id: SectionId; label: string; helper: string }> = [
  {
    id: "dashboard",
    label: "Inicio",
    helper: "Resumen ejecutivo",
  },
  {
    id: "costos",
    label: "Cargar costos",
    helper: "Clasificar pagos",
  },
  {
    id: "productos",
    label: "Productos",
    helper: "Precios y unidades",
  },
  {
    id: "analisis",
    label: "Analisis",
    helper: "Costo unitario",
  },
  {
    id: "presupuestos",
    label: "Presupuestos",
    helper: "Precio sugerido",
  },
  {
    id: "reportes",
    label: "Reportes",
    helper: "Alertas y criterios",
  },
];

const initialProducts: Product[] = [
  {
    id: "apuntes-a4",
    name: "Apuntes impresos A4",
    family: "Imprenta",
    monthlyUnits: 520,
    productionHours: 120,
    salePrice: 4200,
  },
  {
    id: "anillado",
    name: "Anillado con tapa",
    family: "Imprenta",
    monthlyUnits: 180,
    productionHours: 70,
    salePrice: 6500,
  },
  {
    id: "kit-escolar",
    name: "Kit escolar basico",
    family: "Libreria",
    monthlyUnits: 95,
    productionHours: 26,
    salePrice: 12800,
  },
  {
    id: "cuaderno-premium",
    name: "Cuaderno A4 premium",
    family: "Libreria",
    monthlyUnits: 160,
    productionHours: 34,
    salePrice: 5400,
  },
];

const initialCosts: CostEntry[] = [
  {
    id: 1,
    concept: "Papel obra, tinta y tapas",
    totalAmount: 690000,
    quantity: 1,
    unitLabel: "compra mensual",
    economicType: "Costo",
    behavior: "Variable",
    traceability: "Directo",
    component: "Materia prima",
    productId: "apuntes-a4",
  },
  {
    id: 2,
    concept: "Papel especial y espirales",
    totalAmount: 378000,
    quantity: 1,
    unitLabel: "compra mensual",
    economicType: "Costo",
    behavior: "Variable",
    traceability: "Directo",
    component: "Materia prima",
    productId: "anillado",
  },
  {
    id: 3,
    concept: "Mercaderia kit escolar",
    totalAmount: 750500,
    quantity: 1,
    unitLabel: "compra mensual",
    economicType: "Costo",
    behavior: "Variable",
    traceability: "Directo",
    component: "Materia prima",
    productId: "kit-escolar",
  },
  {
    id: 4,
    concept: "Mercaderia cuadernos premium",
    totalAmount: 496000,
    quantity: 1,
    unitLabel: "compra mensual",
    economicType: "Costo",
    behavior: "Variable",
    traceability: "Directo",
    component: "Materia prima",
    productId: "cuaderno-premium",
  },
  {
    id: 5,
    concept: "Sueldos personal de produccion",
    totalAmount: 420000,
    quantity: 2,
    unitLabel: "empleados",
    economicType: "Costo",
    behavior: "Fijo",
    traceability: "Directo",
    component: "Mano de obra directa",
    productId: "general",
  },
  {
    id: 6,
    concept: "Energia, mantenimiento y depreciacion",
    totalAmount: 185000,
    quantity: 1,
    unitLabel: "mes",
    economicType: "Costo",
    behavior: "Fijo",
    traceability: "Indirecto",
    component: "CIF",
    productId: "general",
  },
  {
    id: 7,
    concept: "Alquiler del local",
    totalAmount: 230000,
    quantity: 1,
    unitLabel: "mes",
    economicType: "Gasto",
    behavior: "Fijo",
    traceability: "No aplica",
    component: "Administracion",
    productId: "general",
  },
  {
    id: 8,
    concept: "Publicidad en redes",
    totalAmount: 90000,
    quantity: 1,
    unitLabel: "campana",
    economicType: "Gasto",
    behavior: "Fijo",
    traceability: "No aplica",
    component: "Comercializacion",
    productId: "general",
  },
  {
    id: 9,
    concept: "Comisiones de Mercado Pago",
    totalAmount: 76000,
    quantity: 1,
    unitLabel: "mes",
    economicType: "Gasto",
    behavior: "Variable",
    traceability: "No aplica",
    component: "Comercializacion",
    productId: "general",
  },
];

const emptyCost: Omit<CostEntry, "id"> = {
  concept: "",
  totalAmount: 0,
  quantity: 1,
  unitLabel: "unidad",
  economicType: "Costo",
  behavior: "Variable",
  traceability: "Directo",
  component: "Materia prima",
  productId: "general",
};

const formatCurrency = (value: number) =>
  new Intl.NumberFormat("es-AR", {
    style: "currency",
    currency: "ARS",
    maximumFractionDigits: 0,
  }).format(value);

const formatNumber = (value: number) =>
  new Intl.NumberFormat("es-AR", { maximumFractionDigits: 1 }).format(value);

export default function Home() {
  const [activeSection, setActiveSection] = useState<SectionId>("dashboard");
  const [products, setProducts] = useState(initialProducts);
  const [costs, setCosts] = useState(initialCosts);
  const [costForm, setCostForm] = useState(emptyCost);
  const [budget, setBudget] = useState<BudgetInput>({
    productId: initialProducts[0]?.id ?? "",
    units: 100,
    desiredMargin: 35,
    extraCosts: 0,
  });

  const analysis = useMemo(
    () => buildAnalysis(products, costs, budget),
    [products, costs, budget],
  );

  const activeProduct =
    analysis.products.find((product) => product.id === budget.productId) ??
    analysis.products[0];

  function addCost() {
    if (!costForm.concept.trim() || costForm.totalAmount <= 0) return;

    const normalized: CostEntry = {
      ...costForm,
      id: Date.now(),
      concept: costForm.concept.trim(),
      traceability:
        costForm.economicType === "Gasto" ? "No aplica" : costForm.traceability,
      productId:
        costForm.traceability === "Directo" && costForm.economicType === "Costo"
          ? costForm.productId
          : "general",
    };

    setCosts((current) => [normalized, ...current]);
    setCostForm(emptyCost);
  }

  function updateCostField<Key extends keyof typeof costForm>(
    key: Key,
    value: (typeof costForm)[Key],
  ) {
    setCostForm((current) => {
      const next = { ...current, [key]: value };

      if (key === "economicType" && value === "Gasto") {
        next.traceability = "No aplica";
        next.productId = "general";
        if (
          next.component === "Materia prima" ||
          next.component === "Mano de obra directa" ||
          next.component === "CIF"
        ) {
          next.component = "Administracion";
        }
      }

      if (key === "economicType" && value === "Costo") {
        next.traceability = "Directo";
        next.component = "Materia prima";
      }

      if (key === "traceability" && value !== "Directo") {
        next.productId = "general";
      }

      return next;
    });
  }

  function updateProduct(
    id: string,
    field: keyof Pick<Product, "monthlyUnits" | "productionHours" | "salePrice">,
    value: number,
  ) {
    setProducts((current) =>
      current.map((product) =>
        product.id === id ? { ...product, [field]: Math.max(0, value) } : product,
      ),
    );
  }

  return (
    <main className="min-h-screen bg-[radial-gradient(circle_at_top_left,#fff_0,#faf4f5_36%,#efe3e5_100%)] text-[#2f2528]">
      <div className="pointer-events-none fixed inset-0 bg-[linear-gradient(115deg,rgba(126,69,73,0.08),transparent_32%,rgba(255,255,255,0.72)_68%)]" />
      <div className="relative grid min-h-screen lg:grid-cols-[304px_1fr]">
        <aside className="border-b border-white/10 bg-[#2f282c] px-5 py-5 text-white shadow-2xl shadow-[#2f282c]/20 lg:border-b-0 lg:border-r">
          <div className="flex items-center gap-3">
            <div className="grid h-11 w-11 place-items-center rounded-2xl bg-[#f1d8da] text-sm font-semibold text-[#653438] shadow-sm">
              CP
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#e7c6c9]">
                Sistema de costos
              </p>
              <h1 className="text-lg font-semibold">Libreria e imprenta</h1>
            </div>
          </div>

          <nav className="mt-8 grid gap-2">
            {sections.map((section) => (
              <button
                className={`rounded-2xl px-4 py-3 text-left transition ${
                  activeSection === section.id
                    ? "bg-white text-[#2f2528] shadow-lg shadow-black/10"
                    : "text-white/82 hover:bg-white/8 hover:text-white"
                }`}
                key={section.id}
                onClick={() => setActiveSection(section.id)}
                type="button"
              >
                <span className="block text-sm font-semibold">{section.label}</span>
                <span className="mt-0.5 block text-xs">{section.helper}</span>
              </button>
            ))}
          </nav>

          <div className="mt-8 rounded-3xl border border-white/10 bg-white/8 p-4 backdrop-blur">
            <p className="text-sm font-semibold text-[#f1d8da]">Guia rapida</p>
            <p className="mt-2 text-sm leading-6 text-white/84">
              Primero cargue los productos. Luego registre cada pago como costo o
              gasto, fijo o variable, y si corresponde asignelo a un producto.
            </p>
          </div>
        </aside>

        <section className="px-4 py-5 sm:px-6 lg:px-8">
          <header className="relative overflow-hidden rounded-[2rem] border border-white/80 bg-white/78 p-5 shadow-xl shadow-[#7e4549]/8 backdrop-blur-xl">
            <div className="absolute right-8 top-8 hidden h-28 w-28 rounded-full bg-[#f1d8da]/70 blur-3xl lg:block" />
            <div className="relative">
            <p className="text-sm font-semibold text-[#9d595c]">
              Panel actual: {sections.find((item) => item.id === activeSection)?.label}
            </p>
            <div className="mt-2 flex flex-col gap-3 xl:flex-row xl:items-end xl:justify-between">
              <div>
                <h2 className="text-2xl font-semibold sm:text-3xl">
                  Control profesional de costos
                </h2>
                <p className="mt-2 max-w-3xl text-sm leading-6 text-[#4f4346]">
                  Pensado para que el comerciante cargue datos simples y el
                  sistema traduzca eso en costo unitario, margen, punto de
                  equilibrio, alertas y presupuestos.
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <SoftPill label="MPD + MOD + CIF" />
                <SoftPill label="Fijo / Variable" />
                <SoftPill label="Punto equilibrio" />
              </div>
            </div>
            </div>
          </header>

          {activeSection === "dashboard" && (
            <DashboardView analysis={analysis} setActiveSection={setActiveSection} />
          )}

          {activeSection === "costos" && (
            <CostsView
              addCost={addCost}
              costForm={costForm}
              costs={costs}
              products={products}
              removeCost={(id) =>
                setCosts((current) => current.filter((cost) => cost.id !== id))
              }
              updateCostField={updateCostField}
            />
          )}

          {activeSection === "productos" && (
            <ProductsView
              analysis={analysis}
              products={products}
              updateProduct={updateProduct}
            />
          )}

          {activeSection === "analisis" && <AnalysisView analysis={analysis} />}

          {activeSection === "presupuestos" && activeProduct && (
            <BudgetView
              activeProduct={activeProduct}
              budget={budget}
              products={analysis.products}
              setBudget={setBudget}
            />
          )}

          {activeSection === "reportes" && <ReportsView analysis={analysis} />}
        </section>
      </div>
    </main>
  );
}

function buildAnalysis(
  products: Product[],
  costs: CostEntry[],
  budget: BudgetInput,
) {
  const totalHours = products.reduce(
    (total, product) => total + product.productionHours,
    0,
  );
  const totalUnits = products.reduce(
    (total, product) => total + product.monthlyUnits,
    0,
  );
  const fixedCosts = costs
    .filter((cost) => cost.behavior === "Fijo")
    .reduce((total, cost) => total + cost.totalAmount, 0);
  const directLabor = costs
    .filter((cost) => cost.component === "Mano de obra directa")
    .reduce((total, cost) => total + cost.totalAmount, 0);
  const cif = costs
    .filter((cost) => cost.component === "CIF" || cost.traceability === "Indirecto")
    .reduce((total, cost) => total + cost.totalAmount, 0);
  const modRate = totalHours > 0 ? directLabor / totalHours : 0;
  const cifRate = totalHours > 0 ? cif / totalHours : 0;

  const productReports = products.map((product) => {
    const directMaterials = costs
      .filter(
        (cost) =>
          cost.productId === product.id && cost.component === "Materia prima",
      )
      .reduce((total, cost) => total + cost.totalAmount, 0);
    const commercialVariable = costs
      .filter(
        (cost) =>
          cost.behavior === "Variable" &&
          cost.economicType === "Gasto" &&
          cost.component === "Comercializacion",
      )
      .reduce((total, cost) => total + cost.totalAmount, 0);
    const commercialPerUnit =
      totalUnits > 0 ? commercialVariable / totalUnits : 0;
    const mpdUnit = product.monthlyUnits > 0 ? directMaterials / product.monthlyUnits : 0;
    const modUnit =
      product.monthlyUnits > 0
        ? (product.productionHours * modRate) / product.monthlyUnits
        : 0;
    const cifUnit =
      product.monthlyUnits > 0
        ? (product.productionHours * cifRate) / product.monthlyUnits
        : 0;
    const variableUnitCost = mpdUnit + modUnit + cifUnit + commercialPerUnit;
    const contribution = product.salePrice - variableUnitCost;
    const marginRate = product.salePrice > 0 ? contribution / product.salePrice : 0;
    const monthlyContribution = contribution * product.monthlyUnits;
    const breakEvenUnits = contribution > 0 ? fixedCosts / contribution : 0;
    const suggestedPrice =
      budget.desiredMargin < 100
        ? (variableUnitCost + budget.extraCosts / Math.max(1, budget.units)) /
          (1 - budget.desiredMargin / 100)
        : 0;

    return {
      ...product,
      directMaterials,
      mpdUnit,
      modUnit,
      cifUnit,
      commercialPerUnit,
      variableUnitCost,
      contribution,
      marginRate,
      monthlyContribution,
      breakEvenUnits,
      suggestedPrice,
    };
  });

  const revenue = productReports.reduce(
    (total, product) => total + product.salePrice * product.monthlyUnits,
    0,
  );
  const totalVariableCost = productReports.reduce(
    (total, product) => total + product.variableUnitCost * product.monthlyUnits,
    0,
  );
  const totalContribution = productReports.reduce(
    (total, product) => total + product.monthlyContribution,
    0,
  );
  const operatingResult = totalContribution - fixedCosts;
  const contributionRate = revenue > 0 ? totalContribution / revenue : 0;
  const breakEvenRevenue = contributionRate > 0 ? fixedCosts / contributionRate : 0;
  const selectedProduct =
    productReports.find((product) => product.id === budget.productId) ??
    productReports[0];

  const alerts = productReports.flatMap((product) => {
    const productAlerts: string[] = [];
    if (product.contribution <= 0) {
      productAlerts.push(
        `${product.name}: el precio no cubre su costo variable unitario.`,
      );
    } else if (product.marginRate < 0.25) {
      productAlerts.push(
        `${product.name}: margen bajo. Revisar precio, insumos o horas.`,
      );
    }

    return productAlerts;
  });

  if (operatingResult < 0) {
    alerts.unshift("Resultado operativo negativo: el negocio no cubre sus costos fijos.");
  }

  return {
    products: productReports,
    totalHours,
    fixedCosts,
    directLabor,
    cif,
    modRate,
    cifRate,
    revenue,
    totalVariableCost,
    totalContribution,
    operatingResult,
    contributionRate,
    breakEvenRevenue,
    selectedProduct,
    alerts,
  };
}

function DashboardView({
  analysis,
  setActiveSection,
}: {
  analysis: ReturnType<typeof buildAnalysis>;
  setActiveSection: (section: SectionId) => void;
}) {
  return (
    <div className="mt-5 grid gap-5">
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <Metric
          label="Ventas proyectadas"
          value={formatCurrency(analysis.revenue)}
          helper="Segun precio y unidades mensuales"
        />
        <Metric
          label="Costos fijos"
          value={formatCurrency(analysis.fixedCosts)}
          helper="No dependen del volumen vendido"
        />
        <Metric
          label="Resultado"
          value={formatCurrency(analysis.operatingResult)}
          helper="Contribucion total menos fijos"
          tone={analysis.operatingResult >= 0 ? "positive" : "negative"}
        />
        <Metric
          label="Punto equilibrio"
          value={formatCurrency(analysis.breakEvenRevenue)}
          helper="Ventas necesarias para no perder"
        />
      </div>

      <Panel title="Flujo recomendado" eyebrow="Para cargar sin confundirse">
        <div className="grid gap-3 md:grid-cols-4">
          {[
            ["1", "Productos", "Cargue precio, unidades y horas."],
            ["2", "Costos", "Clasifique cada pago con ayuda del formulario."],
            ["3", "Analisis", "Revise costo unitario, margen y equilibrio."],
            ["4", "Presupuesto", "Genere precio sugerido por margen."],
          ].map(([step, title, text], index) => (
            <button
              className="rounded-3xl border border-white/80 bg-white/70 p-4 text-left shadow-sm shadow-[#7e4549]/5 transition hover:-translate-y-0.5 hover:bg-white hover:shadow-lg hover:shadow-[#7e4549]/10"
              key={step}
              onClick={() =>
                setActiveSection(
                  (["productos", "costos", "analisis", "presupuestos"] as SectionId[])[
                    index
                  ] ?? "dashboard",
                )
              }
              type="button"
            >
              <span className="grid h-8 w-8 place-items-center rounded-full bg-[#7f4549] text-sm font-semibold text-white">
                {step}
              </span>
              <p className="mt-3 font-semibold">{title}</p>
              <p className="mt-1 text-sm leading-6 text-[#4f4346]">{text}</p>
            </button>
          ))}
        </div>
      </Panel>

      <Panel title="Productos con mayor atencion" eyebrow="Lectura rapida">
        <div className="grid gap-3 lg:grid-cols-2">
          {analysis.products.map((product) => (
            <div
              className="rounded-3xl border border-white/80 bg-white/76 p-4 shadow-sm shadow-[#7e4549]/5"
              key={product.id}
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-semibold">{product.name}</p>
                  <p className="text-sm text-[#4f4346]">{product.family}</p>
                </div>
                <StatusBadge ok={product.marginRate >= 0.25} />
              </div>
              <div className="mt-4 grid grid-cols-3 gap-2 text-sm">
                <SmallStat
                  label="Costo unit."
                  value={formatCurrency(product.variableUnitCost)}
                />
                <SmallStat label="Precio" value={formatCurrency(product.salePrice)} />
                <SmallStat
                  label="Margen"
                  value={`${formatNumber(product.marginRate * 100)}%`}
                />
              </div>
            </div>
          ))}
        </div>
      </Panel>
    </div>
  );
}

function CostsView({
  addCost,
  costForm,
  costs,
  products,
  removeCost,
  updateCostField,
}: {
  addCost: () => void;
  costForm: Omit<CostEntry, "id">;
  costs: CostEntry[];
  products: Product[];
  removeCost: (id: number) => void;
  updateCostField: <Key extends keyof Omit<CostEntry, "id">>(
    key: Key,
    value: Omit<CostEntry, "id">[Key],
  ) => void;
}) {
  const isCost = costForm.economicType === "Costo";
  const isDirectCost = isCost && costForm.traceability === "Directo";

  return (
    <div className="mt-5 grid gap-5 xl:grid-cols-[430px_1fr]">
      <Panel title="Nuevo registro" eyebrow="Alta de costo o gasto">
        <div className="space-y-4">
          <TextField
            label="Concepto"
            placeholder="Ej: resmas A4, alquiler, toner, contador..."
            value={costForm.concept}
            onChange={(value) => updateCostField("concept", value)}
          />
          <div className="grid gap-3 sm:grid-cols-2">
            <NumberField
              label="Importe total"
              value={costForm.totalAmount}
              onChange={(value) => updateCostField("totalAmount", value)}
            />
            <NumberField
              label="Cantidad"
              value={costForm.quantity}
              onChange={(value) => updateCostField("quantity", value)}
            />
          </div>
          <TextField
            label="Unidad de medida"
            placeholder="mes, resmas, empleados, trabajos..."
            value={costForm.unitLabel}
            onChange={(value) => updateCostField("unitLabel", value)}
          />

          <Segmented
            label="Primero decida: costo o gasto"
            options={["Costo", "Gasto"]}
            value={costForm.economicType}
            onChange={(value) => updateCostField("economicType", value)}
          />
          <Segmented
            label="Comportamiento"
            options={["Fijo", "Variable"]}
            value={costForm.behavior}
            onChange={(value) => updateCostField("behavior", value)}
          />

          {isCost ? (
            <>
              <Segmented
                label="Asignacion"
                options={["Directo", "Indirecto"]}
                value={costForm.traceability === "No aplica" ? "Directo" : costForm.traceability}
                onChange={(value) => updateCostField("traceability", value)}
              />
              <SelectField
                label="Componente del costo"
                value={costForm.component}
                onChange={(value) =>
                  updateCostField("component", value as CostEntry["component"])
                }
                options={["Materia prima", "Mano de obra directa", "CIF"]}
              />
            </>
          ) : (
            <SelectField
              label="Tipo de gasto"
              value={costForm.component}
              onChange={(value) =>
                updateCostField("component", value as CostEntry["component"])
              }
              options={["Administracion", "Comercializacion", "Financiero"]}
            />
          )}

          {isDirectCost && (
            <SelectField
              label="Producto asociado"
              value={costForm.productId}
              onChange={(value) => updateCostField("productId", value)}
              options={products.map((product) => product.id)}
              renderLabel={(id) =>
                products.find((product) => product.id === id)?.name ?? id
              }
            />
          )}

          <div className="rounded-2xl bg-[#fff7f7] p-4 text-sm leading-6 text-[#4f4346]">
            <strong className="font-semibold text-[#6d3034]">Ayuda:</strong>{" "}
            costo participa en producir o comprar el producto. Gasto sostiene el
            negocio. Fijo no cambia con la cantidad; variable sube o baja con
            las unidades.
          </div>

          <button
            className="w-full rounded-2xl bg-[#9f565a] px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#8f494d]"
            onClick={addCost}
            type="button"
          >
            Guardar registro
          </button>
        </div>
      </Panel>

      <Panel title="Registros cargados" eyebrow="Baja y control">
        <div className="space-y-3">
          {costs.map((cost) => (
            <div
              className="rounded-3xl border border-white/80 bg-white/76 p-4 shadow-sm shadow-[#7e4549]/5"
              key={cost.id}
            >
              <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
                <div>
                  <p className="font-semibold">{cost.concept}</p>
                  <p className="mt-1 text-sm text-[#4f4346]">
                    {cost.quantity} {cost.unitLabel} ·{" "}
                    {formatCurrency(cost.totalAmount / Math.max(1, cost.quantity))} por unidad
                    de carga
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <Tag>{cost.economicType}</Tag>
                    <Tag>{cost.behavior}</Tag>
                    <Tag>{cost.traceability}</Tag>
                    <Tag>{cost.component}</Tag>
                  </div>
                </div>
                <div className="flex items-center justify-between gap-4 md:block md:text-right">
                  <p className="text-lg font-semibold">
                    {formatCurrency(cost.totalAmount)}
                  </p>
                  <button
                    className="mt-2 rounded-full border border-[#d8b8ba] px-3 py-1 text-sm font-semibold text-[#8f494d]"
                    onClick={() => removeCost(cost.id)}
                    type="button"
                  >
                    Eliminar
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </Panel>
    </div>
  );
}

function ProductsView({
  analysis,
  products,
  updateProduct,
}: {
  analysis: ReturnType<typeof buildAnalysis>;
  products: Product[];
  updateProduct: (
    id: string,
    field: keyof Pick<Product, "monthlyUnits" | "productionHours" | "salePrice">,
    value: number,
  ) => void;
}) {
  return (
    <div className="mt-5 grid gap-5">
      <Panel title="Productos y servicios" eyebrow="Datos comerciales">
        <div className="mb-5 rounded-3xl border border-white/80 bg-[#fff7f7]/84 p-4 text-sm leading-6 text-[#4f4346] shadow-sm shadow-[#7e4549]/5">
          <strong className="font-semibold text-[#6d3034]">Que significa horas/mes:</strong>{" "}
          es la cantidad estimada de horas de trabajo o maquina que ese producto
          consume en un mes. Sirve para repartir la mano de obra directa y los
          costos indirectos de fabricacion. Ejemplo: si las impresoras y el
          personal dedican unas 120 horas mensuales a apuntes A4, cargue 120.
        </div>
        <div className="grid gap-4">
          {products.map((product) => {
            const report = analysis.products.find((item) => item.id === product.id);

            return (
              <div
                className="rounded-3xl border border-white/80 bg-white/76 p-4 shadow-sm shadow-[#7e4549]/5"
                key={product.id}
              >
                <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                  <div>
                    <p className="font-semibold">{product.name}</p>
                    <p className="text-sm text-[#4f4346]">{product.family}</p>
                  </div>
                  <div className="grid gap-3 sm:grid-cols-3 lg:w-[620px]">
                    <NumberField
                      label="Unidades/mes"
                      value={product.monthlyUnits}
                      onChange={(value) =>
                        updateProduct(product.id, "monthlyUnits", value)
                      }
                    />
                    <NumberField
                      label="Horas/mes"
                      value={product.productionHours}
                      onChange={(value) =>
                        updateProduct(product.id, "productionHours", value)
                      }
                    />
                    <NumberField
                      label="Precio venta"
                      value={product.salePrice}
                      onChange={(value) =>
                        updateProduct(product.id, "salePrice", value)
                      }
                    />
                  </div>
                </div>
                {report && (
                  <div className="mt-4 grid gap-2 sm:grid-cols-4">
                    <SmallStat
                      label="Costo unitario"
                      value={formatCurrency(report.variableUnitCost)}
                    />
                    <SmallStat
                      label="Margen unitario"
                      value={formatCurrency(report.contribution)}
                    />
                    <SmallStat
                      label="Margen %"
                      value={`${formatNumber(report.marginRate * 100)}%`}
                    />
                    <SmallStat
                      label="Equilibrio"
                      value={`${formatNumber(report.breakEvenUnits)} u.`}
                    />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </Panel>
    </div>
  );
}

function AnalysisView({ analysis }: { analysis: ReturnType<typeof buildAnalysis> }) {
  return (
    <div className="mt-5 grid gap-5">
      <div className="grid gap-4 md:grid-cols-3">
        <Metric
          label="Tasa MOD"
          value={formatCurrency(analysis.modRate)}
          helper="Mano de obra directa / horas mensuales cargadas"
        />
        <Metric
          label="Tasa CIF"
          value={formatCurrency(analysis.cifRate)}
          helper="CIF / horas mensuales cargadas"
        />
        <Metric
          label="Margen contribucion"
          value={`${formatNumber(analysis.contributionRate * 100)}%`}
          helper="Contribucion total / ventas"
        />
      </div>

      <Panel title="Costo unitario por producto" eyebrow="MPD + MOD + CIF">
        <div className="overflow-hidden rounded-3xl border border-white/80 shadow-sm shadow-[#7e4549]/5">
          <div className="hidden grid-cols-8 bg-[#efe1e3] px-4 py-3 text-sm font-semibold text-[#6d3034] lg:grid">
            <span>Producto</span>
            <span>MPD</span>
            <span>MOD</span>
            <span>CIF</span>
            <span>Comercial</span>
            <span>Costo var.</span>
            <span>Precio</span>
            <span>Margen</span>
          </div>
          {analysis.products.map((product) => (
            <div
              className="grid gap-2 border-t border-white/80 bg-white/76 px-4 py-4 text-sm lg:grid-cols-8 lg:items-center"
              key={product.id}
            >
              <span className="font-semibold">{product.name}</span>
              <span>{formatCurrency(product.mpdUnit)}</span>
              <span>{formatCurrency(product.modUnit)}</span>
              <span>{formatCurrency(product.cifUnit)}</span>
              <span>{formatCurrency(product.commercialPerUnit)}</span>
              <span className="font-semibold">
                {formatCurrency(product.variableUnitCost)}
              </span>
              <span>{formatCurrency(product.salePrice)}</span>
              <span className={product.contribution > 0 ? "text-emerald-700" : "text-[#a34246]"}>
                {formatCurrency(product.contribution)}
              </span>
            </div>
          ))}
        </div>
      </Panel>
    </div>
  );
}

function BudgetView({
  activeProduct,
  budget,
  products,
  setBudget,
}: {
  activeProduct: ReturnType<typeof buildAnalysis>["products"][number];
  budget: BudgetInput;
  products: ReturnType<typeof buildAnalysis>["products"];
  setBudget: React.Dispatch<React.SetStateAction<BudgetInput>>;
}) {
  const total = activeProduct.suggestedPrice * budget.units;

  return (
    <div className="mt-5 grid gap-5 xl:grid-cols-[420px_1fr]">
      <Panel title="Armar presupuesto" eyebrow="Precio sugerido">
        <div className="space-y-4">
          <SelectField
            label="Producto"
            value={budget.productId}
            onChange={(value) =>
              setBudget((current) => ({ ...current, productId: value }))
            }
            options={products.map((product) => product.id)}
            renderLabel={(id) =>
              products.find((product) => product.id === id)?.name ?? id
            }
          />
          <NumberField
            label="Cantidad solicitada"
            value={budget.units}
            onChange={(value) =>
              setBudget((current) => ({ ...current, units: Math.max(1, value) }))
            }
          />
          <NumberField
            label="Margen deseado %"
            value={budget.desiredMargin}
            onChange={(value) =>
              setBudget((current) => ({
                ...current,
                desiredMargin: Math.min(95, Math.max(0, value)),
              }))
            }
          />
          <NumberField
            label="Costos extra del pedido"
            value={budget.extraCosts}
            onChange={(value) =>
              setBudget((current) => ({ ...current, extraCosts: Math.max(0, value) }))
            }
          />
        </div>
      </Panel>

      <Panel title="Resultado del presupuesto" eyebrow="Para vender sin perder">
        <div className="rounded-3xl bg-[#7f4549] p-6 text-white">
          <p className="text-sm text-white/88">Precio unitario recomendado</p>
          <p className="mt-2 text-4xl font-semibold">
            {formatCurrency(activeProduct.suggestedPrice)}
          </p>
          <div className="mt-6 grid gap-3 md:grid-cols-3">
            <Result label="Total pedido" value={formatCurrency(total)} />
            <Result
              label="Costo unitario"
              value={formatCurrency(activeProduct.variableUnitCost)}
            />
            <Result
              label="Margen actual"
              value={`${formatNumber(activeProduct.marginRate * 100)}%`}
            />
          </div>
        </div>
      </Panel>
    </div>
  );
}

function ReportsView({ analysis }: { analysis: ReturnType<typeof buildAnalysis> }) {
  return (
    <div className="mt-5 grid gap-5">
      <Panel title="Alertas" eyebrow="Control de salud">
        <div className="grid gap-3">
          {analysis.alerts.length === 0 ? (
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm font-semibold text-emerald-800">
              No hay alertas criticas con los datos actuales.
            </div>
          ) : (
            analysis.alerts.map((alert) => (
              <div
                className="rounded-2xl border border-[#e2b7ba] bg-[#fff4f4] p-4 text-sm font-semibold text-[#8d4145]"
                key={alert}
              >
                {alert}
              </div>
            ))
          )}
        </div>
      </Panel>

      <Panel title="Criterios incorporados" eyebrow="Conceptos del material">
        <div className="grid gap-3 md:grid-cols-3">
          <InfoCard
            title="Costo vs gasto"
            text="Costo participa en producir o adquirir el producto. Gasto sostiene administracion, comercializacion o finanzas."
          />
          <InfoCard
            title="Fijo vs variable"
            text="Fijo no cambia por vender mas unidades. Variable cambia con la cantidad producida o vendida."
          />
          <InfoCard
            title="Punto de equilibrio"
            text="Costos fijos divididos por margen de contribucion. Muestra cuanto vender para no ganar ni perder."
          />
        </div>
      </Panel>
    </div>
  );
}

function Panel({
  title,
  eyebrow,
  children,
}: {
  title: string;
  eyebrow: string;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-[2rem] border border-white/80 bg-white/82 p-5 shadow-xl shadow-[#7e4549]/8 backdrop-blur-xl">
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#9d595c]">
        {eyebrow}
      </p>
      <h3 className="mt-1 text-xl font-semibold">{title}</h3>
      <div className="mt-5">{children}</div>
    </section>
  );
}

function Metric({
  label,
  value,
  helper,
  tone = "neutral",
}: {
  label: string;
  value: string;
  helper: string;
  tone?: "neutral" | "positive" | "negative";
}) {
  const color =
    tone === "positive"
      ? "text-emerald-700"
      : tone === "negative"
        ? "text-[#a34246]"
        : "text-[#2f2528]";

  return (
    <article className="rounded-[2rem] border border-white/80 bg-white/82 p-5 shadow-xl shadow-[#7e4549]/8 backdrop-blur-xl transition hover:-translate-y-0.5 hover:shadow-2xl hover:shadow-[#7e4549]/10">
      <p className="text-sm font-semibold text-[#4f4346]">{label}</p>
      <p className={`mt-2 text-2xl font-semibold ${color}`}>
        {value}
      </p>
      <p className="mt-2 text-sm leading-6 text-[#55494c]">{helper}</p>
    </article>
  );
}

function TextField({
  label,
  placeholder,
  value,
  onChange,
}: {
  label: string;
  placeholder?: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <label className="block">
      <span className="text-sm font-semibold text-[#534548]">{label}</span>
      <input
        className="mt-2 w-full rounded-2xl border border-white bg-white/78 px-4 py-3 text-sm shadow-inner shadow-[#7e4549]/5 outline-none transition focus:border-[#bc8084] focus:bg-white focus:ring-4 focus:ring-[#f2d9da]"
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        value={value}
      />
    </label>
  );
}

function NumberField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: number;
  onChange: (value: number) => void;
}) {
  return (
    <label className="block">
      <span className="text-sm font-semibold text-[#534548]">{label}</span>
      <input
        className="mt-2 w-full rounded-2xl border border-white bg-white/78 px-4 py-3 text-sm shadow-inner shadow-[#7e4549]/5 outline-none transition focus:border-[#bc8084] focus:bg-white focus:ring-4 focus:ring-[#f2d9da]"
        min="0"
        onChange={(event) => onChange(Number(event.target.value))}
        type="number"
        value={value}
      />
    </label>
  );
}

function SelectField({
  label,
  value,
  options,
  renderLabel,
  onChange,
}: {
  label: string;
  value: string;
  options: string[];
  renderLabel?: (value: string) => string;
  onChange: (value: string) => void;
}) {
  return (
    <label className="block">
      <span className="text-sm font-semibold text-[#534548]">{label}</span>
      <select
        className="mt-2 w-full rounded-2xl border border-white bg-white/78 px-4 py-3 text-sm shadow-inner shadow-[#7e4549]/5 outline-none transition focus:border-[#bc8084] focus:bg-white focus:ring-4 focus:ring-[#f2d9da]"
        onChange={(event) => onChange(event.target.value)}
        value={value}
      >
        {options.map((option) => (
          <option key={option} value={option}>
            {renderLabel ? renderLabel(option) : option}
          </option>
        ))}
      </select>
    </label>
  );
}

function Segmented<T extends string>({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: T[];
  value: T;
  onChange: (value: T) => void;
}) {
  return (
    <div>
      <p className="text-sm font-semibold text-[#534548]">{label}</p>
      <div className="mt-2 grid grid-cols-2 gap-2">
        {options.map((option) => (
          <button
            className={`rounded-2xl border px-4 py-3 text-sm font-semibold transition ${
              value === option
                ? "border-[#bc8084] bg-[#7f4549] text-white shadow-sm"
                : "border-white bg-white/72 text-[#4f4346] hover:bg-white"
            }`}
            key={option}
            onClick={() => onChange(option)}
            type="button"
          >
            {option}
          </button>
        ))}
      </div>
    </div>
  );
}

function SoftPill({ label }: { label: string }) {
  return (
    <span className="rounded-full border border-white/80 bg-white/72 px-3 py-1.5 text-xs font-semibold text-[#7d3f43] shadow-sm shadow-[#7e4549]/5">
      {label}
    </span>
  );
}

function Tag({ children }: { children: React.ReactNode }) {
  return (
    <span className="rounded-full bg-[#f4e6e8] px-2.5 py-1 text-xs font-semibold text-[#7d3f43]">
      {children}
    </span>
  );
}

function SmallStat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-white/70 bg-[#fbf7f7]/80 p-3">
      <p className="text-xs font-semibold text-[#55494c]">{label}</p>
      <p className="mt-1 text-sm font-semibold text-[#2f2528]">{value}</p>
    </div>
  );
}

function Result({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl bg-white/10 p-4">
      <p className="text-sm text-white/88">{label}</p>
      <p className="mt-1 text-xl font-semibold">{value}</p>
    </div>
  );
}

function InfoCard({ title, text }: { title: string; text: string }) {
  return (
    <article className="rounded-2xl border border-white/80 bg-white/70 p-4 shadow-sm shadow-[#7e4549]/5">
      <p className="font-semibold">{title}</p>
      <p className="mt-2 text-sm leading-6 text-[#4f4346]">{text}</p>
    </article>
  );
}

function StatusBadge({ ok }: { ok: boolean }) {
  return (
    <span
      className={`rounded-full px-3 py-1 text-xs font-semibold ${
        ok ? "bg-emerald-50 text-emerald-700" : "bg-[#fff4f4] text-[#a34246]"
      }`}
    >
      {ok ? "Saludable" : "Revisar"}
    </span>
  );
}
