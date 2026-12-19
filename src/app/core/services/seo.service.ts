// ==========================================
// KEMHA - SEO Service
// Per-route metadata, canonical, Open Graph and JSON-LD management.
// Works in both browser and SSR (domino provides DOCUMENT server-side).
// ==========================================

import { DOCUMENT } from '@angular/common';
import { inject, Injectable } from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';
import { environment } from '../../../environments/environment';
import type { Product } from '../../store';

export interface RouteSeo {
  title?: string;
  description?: string;
  robots?: string;
}

const DEFAULT_TITLE = 'KEMHA — Private Archival House | 450 GSM Heavyweight Garments';
const DEFAULT_DESCRIPTION =
  'KEMHA is a private archival house crafting numbered 450 GSM heavyweight French terry garments with 92.5 sterling silver detailing.';
const INDEX_ROBOTS = 'index, follow, max-image-preview:large, max-snippet:-1';
const NOINDEX_ROBOTS = 'noindex, nofollow';
const PRODUCT_SCHEMA_ID = 'kemha-product-jsonld';

@Injectable({ providedIn: 'root' })
export class SeoService {
  private readonly title = inject(Title);
  private readonly meta = inject(Meta);
  private readonly document = inject(DOCUMENT);

  private get siteUrl(): string {
    return environment.siteUrl;
  }

  private get defaultOgImage(): string {
    return `${this.siteUrl}/og-image.png`;
  }

  /**
   * Applies route-level metadata. Called on every NavigationEnd with the
   * deepest activated route's `data.seo` payload.
   */
  applyRouteMeta(seo: RouteSeo | undefined, path: string): void {
    const title = seo?.title ?? DEFAULT_TITLE;
    const description = seo?.description ?? DEFAULT_DESCRIPTION;
    const robots = seo?.robots ?? INDEX_ROBOTS;
    const url = `${this.siteUrl}${path}`;

    this.title.setTitle(title);
    this.meta.updateTag({ name: 'description', content: description });
    this.meta.updateTag({ name: 'robots', content: robots });
    this.updateCanonical(url);

    this.meta.updateTag({ property: 'og:type', content: 'website' });
    this.meta.updateTag({ property: 'og:title', content: title });
    this.meta.updateTag({ property: 'og:description', content: description });
    this.meta.updateTag({ property: 'og:url', content: url });
    this.meta.updateTag({ property: 'og:image', content: this.defaultOgImage });
    this.meta.updateTag({ name: 'twitter:title', content: title });
    this.meta.updateTag({ name: 'twitter:description', content: description });
    this.meta.updateTag({ name: 'twitter:image', content: this.defaultOgImage });

    // Clear any product schema when navigating to a non-product page
    this.removeJsonLd(PRODUCT_SCHEMA_ID);
  }

  /**
   * Applies product-level metadata for the product detail page: title,
   * description, og:type=product, the product's Cloudinary image, and a
   * Product + Offer JSON-LD block for rich results.
   */
  setProduct(product: Product): void {
    const url = `${this.siteUrl}/products/${product.id}`;
    const title = `${product.name} — KEMHA | Numbered Archival Release`;
    const description = product.description
      ? `${product.description} Numbered 450 GSM heavyweight garment — archival sizes M–XXL.`
      : `Numbered 450 GSM heavyweight garment by KEMHA — archival sizes M–XXL.`;
    const image = product.imageUrls?.[0] || this.defaultOgImage;

    this.title.setTitle(title);
    this.meta.updateTag({ name: 'description', content: description });
    this.meta.updateTag({ name: 'robots', content: INDEX_ROBOTS });
    this.updateCanonical(url);

    this.meta.updateTag({ property: 'og:type', content: 'product' });
    this.meta.updateTag({ property: 'og:title', content: title });
    this.meta.updateTag({ property: 'og:description', content: description });
    this.meta.updateTag({ property: 'og:url', content: url });
    this.meta.updateTag({ property: 'og:image', content: image });
    this.meta.updateTag({ name: 'twitter:title', content: title });
    this.meta.updateTag({ name: 'twitter:description', content: description });
    this.meta.updateTag({ name: 'twitter:image', content: image });

    const totalStock = (product.sizes ?? []).reduce((sum, s) => sum + (s.stock ?? 0), 0);
    this.injectJsonLd(
      {
        '@context': 'https://schema.org',
        '@type': 'Product',
        '@id': `${url}#product`,
        name: product.name,
        description: product.description || undefined,
        image: product.imageUrls?.length ? product.imageUrls : undefined,
        sku: product.sku,
        url,
        brand: { '@id': `${this.siteUrl}/#brand` },
        material: '450 GSM heavyweight cotton French terry',
        offers: {
          '@type': 'Offer',
          url,
          priceCurrency: product.currency || 'INR',
          price: product.price,
          availability:
            totalStock > 0
              ? 'https://schema.org/InStock'
              : 'https://schema.org/OutOfStock',
          itemCondition: 'https://schema.org/NewCondition',
        },
      },
      PRODUCT_SCHEMA_ID
    );
  }

  /** Upserts a `<link rel="canonical">` element in the head. */
  private updateCanonical(url: string): void {
    let link = this.document.head.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
    if (!link) {
      link = this.document.createElement('link');
      link.setAttribute('rel', 'canonical');
      this.document.head.appendChild(link);
    }
    link.setAttribute('href', url);
  }

  /** Upserts a JSON-LD script element (identified by id so it can be replaced). */
  injectJsonLd(schema: Record<string, unknown>, id: string): void {
    let script = this.document.getElementById(id) as HTMLScriptElement | null;
    if (!script) {
      script = this.document.createElement('script');
      script.id = id;
      script.setAttribute('type', 'application/ld+json');
      this.document.head.appendChild(script);
    }
    script.textContent = JSON.stringify(schema);
  }

  private removeJsonLd(id: string): void {
    this.document.getElementById(id)?.remove();
  }
}
