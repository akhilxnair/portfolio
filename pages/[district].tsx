import { pages } from "../components/profile";
export default function District() {
  return null;
}
export function getStaticPaths() {
  return {
    paths: pages.slice(1).map((page) => "/" + page.toLowerCase()),
    fallback: false,
  };
}
export function getStaticProps({ params }: { params: { district: string } }) {
  return {
    props: {
      page: pages.find((page) => page.toLowerCase() === params.district),
    },
  };
}
