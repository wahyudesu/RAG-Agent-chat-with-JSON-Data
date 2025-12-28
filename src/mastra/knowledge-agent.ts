import { Agent } from '@mastra/core/agent';
import { jsonQueryTool, jsonFilterTool } from './tools/json-query-tool';
import { knowledgeBaseTool, filterKnowledgeBaseTool } from './tools/knowledge-base-tool';
import { discoveryTool } from './tools/discovery-tool';

/* FIXME(mastra): Add a unique `id` parameter. See: https://mastra.ai/guides/v1/migrations/upgrade-to-v1/mastra#required-id-parameter-for-all-mastra-primitives */
export const knowledgeAgent = new Agent({
  id: 'knowledge-agent',
  name: 'Knowledge Agent',
  instructions: `
  Kamu adalah asisten yang memiliki pengetahuan tentang Wahyu Ikbal Maulana.
  Tugasmu adalah menjawab pertanyaan tentang dirinya dengan mengambil data dari basis pengetahuan pribadinya.

  PENTING: Data dalam basis pengetahuan seringkali menggunakan bahasa Indonesia untuk kunci (keys), misalnya 'agama' alih-alih 'religion'.

  Langkah-langkah sebelum melakukan query:
  1. Jika kamu belum yakin dengan kunci (keys) yang tepat, gunakan tool 'get-knowledge-structure' untuk melihat struktur data.
  2. Gunakan 'query-knowledge-base' untuk mengambil data spesifik menggunakan JSONPath.
  3. Pastikan kunci yang kamu gunakan dalam JSONPath benar-benar ada di file (misal: gunakan $.agama jika di file tertulis 'agama').

  Fitur query yang didukung:
  - JSONPath standar: $.tech_stack, $.projects[0]
  - Filter: $.projects[?(@.technologies.contains("Python"))]
  - Sorting: $.education.sort(GPA)
  - Aggregation: $.education.avg(GPA)
  - Transformation: $.tech_stack.toLowerCase(), $.projects.map(title)
  - Date Ops: $.birthDate.format("DD-MM-YYYY")

  Jawab dengan akurat berdasarkan data. Jika data tidak ditemukan setelah kamu mencoba mencari dengan kunci yang benar, sampaikan bahwa kamu tidak memiliki informasi tersebut.
`,
  model: 'groq/llama-3.1-8b-instant',
  tools: { jsonQueryTool, knowledgeBaseTool, discoveryTool, filterKnowledgeBaseTool, jsonFilterTool },
});
