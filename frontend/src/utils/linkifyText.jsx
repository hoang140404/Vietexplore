const tokenPattern = /(https?:\/\/[^\s]+|\/(?:cart|checkout)\b|[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}|0\d{9,10})/gi;
const tokenTestPattern = /^(https?:\/\/[^\s]+|\/(?:cart|checkout)\b|[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}|0\d{9,10})$/i;

const cleanTrailingPunctuation = (value) => {
  const match = value.match(/^(.+?)([.,;:!?)]*)$/);
  return {
    text: match?.[1] || value,
    trailing: match?.[2] || ""
  };
};

const getLinkProps = (value) => {
  if (/^https?:\/\//i.test(value)) {
    return {
      href: value,
      target: "_blank",
      rel: "noreferrer"
    };
  }

  if (value.startsWith("/")) {
    return {
      href: value
    };
  }

  if (/^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i.test(value)) {
    return {
      href: `mailto:${value}`
    };
  }

  return {
    href: `tel:${value}`
  };
};

export const renderLinkedText = (text = "") => {
  const parts = text.split(tokenPattern);

  return parts.map((part, index) => {
    if (!part) return null;

    if (!tokenTestPattern.test(part)) {
      return part;
    }

    const { text: linkText, trailing } = cleanTrailingPunctuation(part);
    const linkProps = getLinkProps(linkText);

    return (
      <span key={`${linkText}-${index}`}>
        <a {...linkProps}>{linkText}</a>
        {trailing}
      </span>
    );
  });
};
