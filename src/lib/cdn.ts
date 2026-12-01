// Imagens do CDN em vários tamanhos, pelo redimensionador (/api/public/resize/<largura>/clients/...).
// O redimensionador não amplia, responde WebP e guarda em cache por 1 ano (immutable).

/**
 * srcset de uma foto do CDN. `larguraReal` é a largura do arquivo original (vai como último item,
 * sem redimensionar). Só entram larguras menores que a original.
 */
export function srcsetFoto(url: string, larguraReal: number, larguras: number[] = [480, 800, 1200]): string | undefined {
  if (!url.includes('media.dmove.com.br/clients/')) return undefined;
  return larguras
    .filter((w) => w < larguraReal)
    .map((w) => `${url.replace('/clients/', `/api/public/resize/${w}/clients/`)} ${w}w`)
    .concat(`${url} ${larguraReal}w`)
    .join(', ');
}
