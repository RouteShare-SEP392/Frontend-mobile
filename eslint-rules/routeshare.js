// Local ESLint rules for RouteShare conventions (AGENTS.md "Design system").
// Kept tiny and dependency-free; each rule has its own severity in eslint.config.js.

const CLASS_PROPS = new Set(['className', 'contentContainerClassName']);
const HEX = /^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/;
// Ends at whitespace, an opacity suffix (bg-white/70) or the end — not inside e.g. "text-white-ish".
const WHITE_BLACK = /(?:^|[\s:])(?:bg|text|border)-(?:white|black)(?=$|[\s/])/;
const ACTIVE = /(?:^|\s)active:/;

/** Static text chunks of a className value: "…", {'…'}, {`…${x}…`} incl. nested ternaries. */
function classChunks(value) {
  const out = [];
  const visit = (node) => {
    if (!node) return;
    if (node.type === 'Literal' && typeof node.value === 'string') out.push([node, node.value]);
    else if (node.type === 'JSXExpressionContainer') visit(node.expression);
    else if (node.type === 'TemplateLiteral') {
      node.quasis.forEach((q) => out.push([q, q.value.raw]));
      node.expressions.forEach(visit);
    } else if (node.type === 'ConditionalExpression') {
      visit(node.consequent);
      visit(node.alternate);
    } else if (node.type === 'LogicalExpression') visit(node.right);
  };
  visit(value);
  return out;
}

function classAttributes(opening) {
  return opening.attributes.filter(
    (a) => a.type === 'JSXAttribute' && a.name && CLASS_PROPS.has(a.name.name),
  );
}

const noActiveOnView = {
  meta: {
    type: 'problem',
    docs: { description: 'Disallow NativeWind `active:` classes on View/Text.' },
    messages: {
      active:
        'NativeWind biến <{{name}}> có `active:` thành Pressable riêng và nuốt cú chạm của Pressable cha. Đổi màu bằng `({ pressed }) =>` của Pressable cha.',
    },
    schema: [],
  },
  create(context) {
    return {
      JSXOpeningElement(node) {
        const name = node.name && node.name.name;
        if (name !== 'View' && name !== 'Text') return;
        for (const attr of classAttributes(node)) {
          for (const [chunk, text] of classChunks(attr.value)) {
            if (ACTIVE.test(text))
              context.report({ node: chunk, messageId: 'active', data: { name } });
          }
        }
      },
    };
  },
};

const designTokens = {
  meta: {
    type: 'suggestion',
    docs: { description: 'Colours must come from theme tokens.' },
    messages: {
      whiteBlack:
        'Dùng token ngữ nghĩa (bg-surface, text-on-primary, text-ink…) thay cho white/black.',
      hex: 'Không hard-code mã hex. Lấy màu từ src/theme/tokens.js (colors.*).',
    },
    schema: [],
  },
  create(context) {
    return {
      JSXOpeningElement(node) {
        for (const attr of classAttributes(node)) {
          for (const [chunk, text] of classChunks(attr.value)) {
            if (WHITE_BLACK.test(text)) context.report({ node: chunk, messageId: 'whiteBlack' });
          }
        }
      },
      Literal(node) {
        if (typeof node.value === 'string' && HEX.test(node.value)) {
          context.report({ node, messageId: 'hex' });
        }
      },
    };
  },
};

module.exports = {
  meta: { name: 'eslint-plugin-routeshare' },
  rules: { 'no-active-on-view': noActiveOnView, 'design-tokens': designTokens },
};
