import React from 'react';

export default function ProductNutritionSection({ product }) {
  return (
    <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-6 lg:p-8">
      <div className="lg:col-span-7 flex flex-col gap-3">
        <h2 className="font-headline text-headline-md text-light-on-surface">
          Ingredients &amp; Harvest Story
        </h2>
        <p className="text-body-md text-light-on-surface-variant">
          <strong>Ingredients:</strong> {product.ingredients}
        </p>
        <p className="text-body-md text-light-on-surface-variant">{product.story}</p>
      </div>
      <div className="lg:col-span-5">
        <h3 className="text-title-md text-light-on-surface mb-3 font-semibold">
          Nutritional Facts (Per {product.servingSize || '100g'} Serving)
        </h3>
        <table className="w-full text-body-sm border border-light-outline-variant rounded overflow-hidden">
          <tbody className="divide-y divide-light-outline-variant tabular-nums">
            {product.nutrition.map(([label, val], idx) => (
              <tr key={label} className={idx % 2 === 0 ? 'bg-light-surface-container-low' : ''}>
                <td className="p-2.5 font-medium">{label}</td>
                <td className="p-2.5 text-right">{val}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
