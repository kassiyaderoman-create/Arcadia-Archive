import {serveAdmin} from '../worker/portable.mjs';

function handle(request) {
  const ip = request.headers.get('x-vercel-forwarded-for')?.split(',')[0]?.trim();
  return serveAdmin(request, {platform:'vercel', ip});
}
export {handle as GET, handle as POST};
