"use client";
import type { ReactNode } from "react";
import type { ProductView } from "@/lib/commerce";
import { WidePhoto } from "@/services/app/_components/wide-photo";

/** 구매 정보 아래로 이어지는 상세페이지. 관리자 상품 수정의 "상세페이지"에서 고치고, 비운 칸은 나오지 않는다. */
export function Story({
  detail,
  spot,
}: {
  detail: ProductView["detail"];
  spot?: ReactNode;
}) {
  const { scenes, facts, table, notice, howto } = detail;
  // 가로 사진은 화면을 채우고, 세로 사진은 둘씩 나란히 놓는다.
  const wide = scenes.filter(({ image }) => image.width > image.height);
  const tall = scenes.filter(({ image }) => image.width <= image.height);
  return (
    <div className="shop-story">
      {wide.map((scene, index) => (
        <section key={scene.image.url + index} className="ff-scene">
          <WidePhoto image={scene.image} mobileImage={scene.mobileImage} />
          <Words {...scene} />
        </section>
      ))}
      {spot}
      {(howto.length > 0 || table.rows.length > 0) && (
        <section className="ff-split">
          <h2>내리는 법</h2>
          <div>
            {howto.length > 0 && (
              <ol className="ff-howto">
                {howto.map((text, index) => (
                  <li key={index}>{text}</li>
                ))}
              </ol>
            )}
            {table.rows.length > 0 && (
              <div className="overflow-x-auto">
                <table>
                  {table.title && <caption>{table.title}</caption>}
                  <thead>
                    <tr>
                      {table.columns.map((name, index) => (
                        <th key={index} scope="col">
                          {name}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {table.rows.map(([name, ...values], row) => (
                      <tr key={row}>
                        <th scope="row">{name}</th>
                        {values.map((value, index) => (
                          <td key={index}>{value}</td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </section>
      )}
      {tall.length > 0 && (
        <div className="ff-pair">
          {tall.map((scene, index) => (
            <section key={scene.image.url + index}>
              <WidePhoto image={scene.image} mobileImage={scene.mobileImage} />
              <Words {...scene} />
            </section>
          ))}
        </div>
      )}
      {(facts.length > 0 || notice) && (
        <section className="ff-split">
          <h2>상품 정보</h2>
          <div>
            <dl className="ff-facts">
              {facts.map(({ name, value }, index) => (
                <div key={index}>
                  <dt>{name}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
            </dl>
            {notice && <p className="ff-notice">{notice}</p>}
          </div>
        </section>
      )}
    </div>
  );
}

function Words({ title, text }: { title: string; text: string }) {
  if (!title && !text) return null;
  return (
    <div>
      {title && <h2>{title}</h2>}
      {text && <p>{text}</p>}
    </div>
  );
}
