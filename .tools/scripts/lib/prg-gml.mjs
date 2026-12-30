/*
 * Reads the counties out of the GML 3.2 that the PRG download service
 * returns: the TERYT code, the official name and the polygons of each one,
 * with holes. The service writes EPSG:4326 as latitude, longitude; GeoJSON
 * wants longitude first, so every pair is swapped here.
 */
function ring(text) {
  const numbers = text.trim().split(/\s+/).map(Number);
  const points = [];
  for (let i = 0; i + 1 < numbers.length; i += 2) points.push([numbers[i + 1], numbers[i]]);
  return points;
}

export function countiesFromGml(gml) {
  return [...gml.matchAll(/<ms:A02_Granice_powiatow>([\s\S]*?)<\/ms:A02_Granice_powiatow>/g)].map(
    ([, member]) => ({
      code: member.match(/<ms:JPT_KOD_JE>([^<]*)</)[1],
      name: member.match(/<ms:JPT_NAZWA_>([^<]*)</)[1],
      polygons: [...member.matchAll(/<gml:Polygon[\s\S]*?<\/gml:Polygon>/g)].map(([polygon]) =>
        [...polygon.matchAll(/<gml:posList[^>]*>([^<]*)</g)].map(([, text]) => ring(text)),
      ),
    }),
  );
}
