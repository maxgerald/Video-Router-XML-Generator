import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import JSZip from 'jszip';
import { getVideohubModel, createCustomModel } from '@/lib/models';
import { buildVideohubLabels, generateLabelsFilename } from '@/lib/buildVideohubXml';
import { buildVideohubXmlFromRoutes } from '@/lib/videohubXmlFromRoutes';
import { MAX_GENERATE_BODY_BYTES, MAX_GENERATE_BODY_MB } from '@/lib/generateApiConstants';

// Schema for the request body - simplified MVP format
const GenerateRequestSchema = z.object({
  routes: z.array(z.object({
    input: z.number(),
    output: z.number(),
    label: z.string()
  })),
  modelKey: z.string(),
  inputLabels: z.array(z.string()).optional(),
  outputLabels: z.array(z.string()).optional(),
  fileType: z.enum(['xml', 'labels', 'both']).optional().default('xml')
});

export async function POST(request: NextRequest) {
  try {
    const contentLength = request.headers.get('content-length');
    if (contentLength != null) {
      const n = parseInt(contentLength, 10);
      if (!Number.isNaN(n) && n > MAX_GENERATE_BODY_BYTES) {
        return NextResponse.json(
          { error: `Request body too large (maximum ${MAX_GENERATE_BODY_MB}MB)` },
          { status: 413 }
        );
      }
    }

    const body = await request.json();
    
    // Validate request body
    const validationResult = GenerateRequestSchema.safeParse(body);
    if (!validationResult.success) {
      return NextResponse.json(
        { error: 'Invalid request body', details: validationResult.error.errors },
        { status: 400 }
      );
    }

    const { routes, modelKey, inputLabels = [], outputLabels = [], fileType = 'xml' } = validationResult.data;

    // Get the Videohub model
    let model = getVideohubModel(modelKey);
    
    // Handle custom models
    if (!model && modelKey.startsWith('custom-')) {
      const match = modelKey.match(/custom-(\d+)x(\d+)/);
      if (match) {
        const inputs = parseInt(match[1]);
        const outputs = parseInt(match[2]);
        model = createCustomModel(inputs, outputs);
      }
    }
    
    if (!model) {
      return NextResponse.json(
        { error: `Invalid model key: ${modelKey}` },
        { status: 400 }
      );
    }

    // Check if this is a Videohub device (not custom)
    const isVideohubDevice = !modelKey.startsWith('custom-') && getVideohubModel(modelKey) !== null;

    // Handle "both" file type - ZIP with XML and labels
    if (fileType === 'both') {
      if (!isVideohubDevice) {
        return NextResponse.json(
          { error: 'ZIP download with labels is only available for Videohub devices' },
          { status: 400 }
        );
      }

      let built;
      try {
        built = buildVideohubXmlFromRoutes(routes, modelKey);
      } catch (e) {
        const msg = e instanceof Error ? e.message : 'Generation failed';
        return NextResponse.json({ error: msg }, { status: 400 });
      }

      const xmlContent = built.xml;
      const xmlFilename = built.filename;
      const labelsContent = buildVideohubLabels(inputLabels, outputLabels, model);
      const labelsFilename = generateLabelsFilename(model);
      
      // Create ZIP file with both XML and labels
      const zip = new JSZip();
      zip.file(xmlFilename, xmlContent);
      zip.file(labelsFilename, labelsContent);
      
      // Generate ZIP as buffer
      const zipBuffer = await zip.generateAsync({ type: 'nodebuffer' });
      
      // Return ZIP file as download
      const timestamp = new Date().toISOString().split('T')[0];
      return new NextResponse(new Uint8Array(zipBuffer), {
        status: 200,
        headers: {
          'Content-Type': 'application/zip',
          'Content-Disposition': `attachment; filename="VideohubExport_${model.name.replace(/\s+/g, '_')}_${timestamp}.zip"`,
          'Cache-Control': 'no-cache'
        }
      });
    }

    // Handle labels file request
    if (fileType === 'labels') {
      if (!isVideohubDevice) {
        return NextResponse.json(
          { error: 'Labels file is only available for Videohub devices' },
          { status: 400 }
        );
      }

      // Generate labels file
      const labelsContent = buildVideohubLabels(inputLabels, outputLabels, model);
      const labelsFilename = generateLabelsFilename(model);
      
      return new NextResponse(labelsContent, {
        status: 200,
        headers: {
          'Content-Type': 'text/plain',
          'Content-Disposition': `attachment; filename="${labelsFilename}"`,
          'Cache-Control': 'no-cache'
        }
      });
    }

    // Handle XML file request (default) — same builder as client preview (T3.01)
    let builtXml;
    try {
      builtXml = buildVideohubXmlFromRoutes(routes, modelKey);
    } catch (e) {
      const msg = e instanceof Error ? e.message : 'Generation failed';
      return NextResponse.json({ error: msg }, { status: 400 });
    }

    const xmlContent = builtXml.xml;
    const xmlFilename = builtXml.filename;

    // Return XML file as download
    return new NextResponse(xmlContent, {
      status: 200,
      headers: {
        'Content-Type': 'application/xml',
        'Content-Disposition': `attachment; filename="${xmlFilename}"`,
        'Cache-Control': 'no-cache'
      }
    });

  } catch (error) {
    console.error('Generate API error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
