"use client";
import Link from "next/link";
import { useMemo, useState } from "react";
import { PlacesMap, type MapPlace } from "./PlacesMap";

export type PlaceRow = MapPlace & { country: string; city: string; when: string; favorite: boolean };

/**
 * Filters + accessible list + lazily loaded map. The list is the keyboard / screen-reader
 * alternative to the map and is fully server-rendered.
 */
export function PlacesExplorer({ places }: { places: PlaceRow[] }) {
  const [country, setCountry] = useState("");
  const [favOnly, setFavOnly] = useState(false);
  const countries = useMemo(() => [...new Set(places.map((p) => p.country))].sort(), [places]);
  const shown = places.filter((p) => (!country || p.country === country) && (!favOnly || p.favorite));

  return (
    <div className="places">
      <div className="places__filters" role="group" aria-label="Filter places">
        <label>
          Country{" "}
          <select value={country} onChange={(e) => setCountry(e.target.value)}>
            <option value="">All countries</option>
            {countries.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </label>
        <label>
          <input type="checkbox" checked={favOnly} onChange={(e) => setFavOnly(e.target.checked)} /> Favourites only
        </label>
        <p className="places__count" aria-live="polite">
          Showing {shown.length} of {places.length}
        </p>
      </div>
      <PlacesMap places={shown} />
      <ol className="entry-index places__list" role="list" aria-label="Visited places">
        {shown.map((p) => (
          <li key={p.slug}>
            <h3 className="entry-index__title">
              <Link href={`/places/${p.slug}`}>{p.title}</Link>
            </h3>
            <p className="meta">
              {[p.city && p.city !== p.title ? p.city : "", p.country, p.when, p.favorite ? "Favourite" : ""]
                .filter(Boolean)
                .map((x) => (
                  <span key={x}>{x}</span>
                ))}
            </p>
          </li>
        ))}
      </ol>
    </div>
  );
}
