import SingleProduct from '../../../../../components/Products/SingleProduct';

export default async function ProductPage({
  params,
}: {
  params: Promise<{
    mainCat: string;
    subCat: string;
    singleProduct: string;
  }>;
}) {
  const { singleProduct } = await params;

  const product = await getProduct(singleProduct);

  if (!product) {
    return <div>Product not found</div>;
  }

  return <SingleProduct productData={product} />;
}

async function getProduct(slug: string) {
  const baseUrl = process.env.WOO_COMMERCE_API_URL!;
  const key = process.env.WC_KEY!;
  const secret = process.env.WC_SECRET!;

  const authHeader =
    'Basic ' + Buffer.from(`${key}:${secret}`).toString('base64');

  const headers = {
    Authorization: authHeader,
  };

  const res = await fetch(`${baseUrl}/products?slug=${slug}`, {
    headers,
    cache: 'no-store',
  });

  if (!res.ok) {
    console.error('Failed to fetch product:', slug);
    return null;
  }

  const data = await res.json();
  const singleProduct = data[0] ?? null;

  if (!singleProduct) return null;

  let formattedVariants: any[] = [];

  // Get WooCommerce related product IDs
  const relatedIDs: number[] = singleProduct.related_ids ?? [];

  if (relatedIDs.length > 0) {
    const idsString = relatedIDs.join(',');

    const relatedRes = await fetch(`${baseUrl}/products?include=${idsString}`, {
      headers,
      cache: 'no-store',
    });

    if (!relatedRes.ok) {
      console.error('Failed to fetch related products');
    } else {
      const relatedData = await relatedRes.json();

      formattedVariants = relatedData.map((item: any) => ({
        id: item.id,
        name: item.name,
        slug: item.slug,
        price: item.price,
        img: item.images?.[0]?.src ?? '/placeholder.png',
      }));
    }
  }

  return {
    singleProduct,
    varients: formattedVariants,
  };
}
