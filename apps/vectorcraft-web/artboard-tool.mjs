// Read both the target and its measurement from one editor snapshot.
export async function registerArtboardTools(context, inspect) {
  const registrations = new AbortController();
  const schema = (properties) => ({type:'object', properties, required:Object.keys(properties), additionalProperties:false});
  function keys(input, required) {
    return input && typeof input === 'object' && !Array.isArray(input) &&
      Reflect.ownKeys(input).length === required.length && required.every(k => Object.hasOwn(input,k));
  }
  function stamp(doc) {
    if (!doc || ![doc.uid, doc.revision].every(n => Number.isSafeInteger(n) && n >= 0)) throw new Error();
    return `${doc.uid}:${doc.revision}`;
  }
  async function register(name, description, properties, execute) {
    await context.registerTool({name, description, inputSchema:schema(properties), annotations:{readOnlyHint:true}, execute},
      {signal:registrations.signal});
  }
  try {
    await register('vectorcraft_project_stamp','Get the open drawing and revision stamp.', {}, async input => {
      if (!keys(input, [])) throw new Error('This tool takes no arguments.');
      try {return stamp(await inspect());} catch {throw new Error('No drawing available.');}
    });
    await register('vectorcraft_artboard_size','Measure an artboard in points at a specified drawing revision. Artboard numbers start at 1.', {
      expected:{type:'string',maxLength:40},artboard:{type:'integer',minimum:1,maximum:1000}
    }, async input => {
      if (!keys(input, ['expected','artboard'])) throw new Error('Expected a drawing stamp and an artboard number.');
      const {expected,artboard} = input;
      if (typeof expected !== 'string' || !/^\d{1,16}:\d{1,16}$/.test(expected) || !Number.isInteger(artboard) || artboard < 1 || artboard > 1000) throw new Error('Invalid measurement request.');
      try {
        const doc = await inspect();
        if (stamp(doc) !== expected) throw new Error();
        const board = doc.artboards[artboard-1];
        if (!board || ![board.width,board.height].every(n=>Number.isFinite(n)&&n>0)) throw new Error();
        return JSON.stringify({widthPt:board.width,heightPt:board.height});
      } catch {
        // Do not return file paths, names, history, or engine errors to clients.
        throw new Error('Cannot measure this artboard at the specified revision.');
      }
    });
  } catch (e) {registrations.abort(); throw e;}
}

if (typeof window !== 'undefined' && window.isSecureContext && window === window.top && navigator.modelContext) {
  // Resolve the page API at invocation. Registration must not delay manual startup.
  registerArtboardTools(navigator.modelContext, () =>
    window.vectorcraft.request('document.inspect', {limit:0,depth:0,childLimit:0})
  ).catch(() => console.warn('VectorCraft could not register its artboard tools.'));
}
