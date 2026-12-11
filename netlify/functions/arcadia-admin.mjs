import {serveAdmin} from '../../worker/portable.mjs';

export default function handle(request, context) {
  return serveAdmin(request, {platform:'netlify', ip:context.ip});
}
export const config = {
  path: ['/admin', '/admin/login', '/admin/save', '/admin/logout', '/api/site-content']
};
