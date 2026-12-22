import type { Metadata } from "next";
import Link from "next/link";
import { getLessons } from "@/lib/content";
import Curriculum from "@/features/learning/Curriculum";

export const metadata: Metadata = { title: "Lộ trình học" };

export default function Page() {
 const lessons = getLessons();
 const advanced = lessons.filter(lesson => lesson.level === "advanced" && lesson.order >= 13);
 return <div className="page-shell">
  <div className="page-intro">
   <span className="eyebrow">HỌC QUA DỰ ÁN / TỪ NỀN TẢNG ĐẾN VẬN HÀNH</span>
   <h1>Lộ trình Kubernetes</h1>
   <p>Xây dựng ứng dụng ghi chú từng bước, rồi mở rộng với Ingress, Gateway API, Helm, autoscaling và quan sát hệ thống.</p>
  </div>
  {advanced.length > 0 && <section className="feature-banner" aria-labelledby="advanced-title">
   <div><span className="eyebrow">LỘ TRÌNH NÂNG CAO</span>
    <h2 id="advanced-title">Đưa ứng dụng tới người dùng, vận hành có kiểm soát.</h2>
    <p>Ingress và TLS · Gateway API · Helm/Kustomize · HPA · Scheduling · NetworkPolicy · Observability · StatefulSet/Job</p>
    <div className="reference-chips">{advanced.map(lesson => <Link key={lesson.id} href={"/learn/" + lesson.slug}>{lesson.title} →</Link>)}</div>
   </div>
  </section>}
  <Curriculum lessons={lessons}/>
  <div className="callout"><strong>Chuẩn bị trước phần nâng cao.</strong>
   <p>Hoàn thành Deployment, Service, cấu hình và lưu trữ trước khi học Ingress. Mỗi lab ghi rõ controller, Metrics API hoặc CNI cần có; điều kiện thực hành khác nhau theo chủ đề.</p>
  </div>
 </div>;
}
