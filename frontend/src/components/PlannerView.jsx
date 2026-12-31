import { FiList } from "react-icons/fi";

export default function PlannerView({ plan }) {
  if (!plan || plan.length === 0) return null;

  return (
    <div className="card h-full p-6 animate-fadeIn">
      <div className="flex items-center gap-2.5 mb-4">
        <span className="grid place-items-center w-8 h-8 rounded-lg bg-brand-600/15 text-brand-400">
          <FiList size={15} />
        </span>
        <h2 className="font-semibold">Execution Plan</h2>
      </div>

      <ol className="space-y-2">
        {plan.map((item) => (
          <li
            key={item.step}
            className="card-inset flex items-center gap-3 px-4 py-3"
          >
            <span className="flex items-center justify-center w-7 h-7 shrink-0 rounded-lg bg-brand-600/15 text-brand-400 text-sm font-semibold">
              {item.step}
            </span>
            <span className="text-gray-100">{item.title}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}
