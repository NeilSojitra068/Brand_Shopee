import Link from "next/link";
import { CustomerShell } from "@/components/layout/CustomerShell";
import { getServerStoreSettings } from "@/lib/services/server-data";

export const dynamic = "force-dynamic";

export default async function TermsPage() {
  const storeSettings = await getServerStoreSettings();

  return (
    <CustomerShell storeSettings={storeSettings}>
      <article className="px-gutter-lg pt-gutter-lg pb-gutter-xl max-w-3xl mx-auto w-full flex flex-col gap-gutter-lg">
        <header className="flex flex-col gap-gutter-xs border-b border-light-outline-variant/60 pb-gutter-lg">
          <span className="font-label text-label-sm uppercase tracking-widest text-light-primary">
            Legal
          </span>
          <h1 className="font-headline text-headline-lg-mobile text-light-on-surface">
            Brand Shopee – Terms &amp; Conditions
          </h1>
          <p className="font-body text-body-sm text-light-on-surface-variant">
            <strong>Last Updated:</strong> December 2026
          </p>
        </header>

        <div className="flex flex-col gap-gutter-md font-body text-body-md text-light-on-surface-variant leading-relaxed">
          <p>
            Welcome to Brand Shopee. These Terms and Conditions govern your
            access to and use of the Brand Shopee website.
          </p>
          <p>
            By accessing, browsing, registering on or using this website, you
            agree to comply with these Terms and Conditions. Please read them
            carefully before using our website.
          </p>

          <section className="flex flex-col gap-gutter-sm pt-gutter-sm">
            <h2 className="font-headline text-headline-md text-light-on-surface">
              1. About Brand Shopee
            </h2>
            <p>
              Brand Shopee is a physical retail store specialising in
              women&apos;s ethnic wear, including kurtis and other fashion
              products from various brands.
            </p>
            <p>Our website serves as an online product catalogue to help customers:</p>
            <ul className="list-disc pl-5 flex flex-col gap-1">
              <li>Explore available products.</li>
              <li>View product photographs and descriptions.</li>
              <li>Check product prices and available sizes.</li>
              <li>Discover brands and collections.</li>
              <li>View promotions and announcements.</li>
              <li>Find our physical store and contact information.</li>
              <li>Save favourite products to a wishlist.</li>
            </ul>
            <p className="p-gutter-md rounded-sm bg-light-surface-container-low border border-light-outline-variant/60 text-light-on-surface">
              <strong>Important:</strong> Brand Shopee does not currently offer
              online purchasing, shopping cart, online checkout, online payments
              or home delivery through this website. All purchases must be
              completed directly at our physical store.
            </p>
          </section>

          <section className="flex flex-col gap-gutter-sm pt-gutter-sm">
            <h2 className="font-headline text-headline-md text-light-on-surface">
              2. Acceptance of Terms
            </h2>
            <p>
              By accessing or using this website, you acknowledge that you have
              read, understood and agreed to these Terms and Conditions. No
              customer account or registration is required to browse the
              catalogue or use the local wishlist.
            </p>
            <p>
              If you do not agree with these terms, please do not use the
              website.
            </p>
          </section>

          <section className="flex flex-col gap-gutter-sm pt-gutter-sm">
            <h2 className="font-headline text-headline-md text-light-on-surface">
              3. Website Usage
            </h2>
            <p>You agree to use this website only for lawful and legitimate purposes.</p>
            <p>You must not:</p>
            <ul className="list-disc pl-5 flex flex-col gap-1">
              <li>Use the website for fraudulent or unlawful activities.</li>
              <li>Attempt to access another user&apos;s account.</li>
              <li>Interfere with website functionality or security.</li>
              <li>Upload malicious files or harmful content.</li>
              <li>Attempt unauthorised access to our database or systems.</li>
              <li>Copy, misuse or distribute website content without permission.</li>
              <li>Use automated methods to collect website information without authorisation.</li>
            </ul>
            <p>
              We reserve the right to restrict access to users who violate these
              terms.
            </p>
          </section>

          <section className="flex flex-col gap-gutter-sm pt-gutter-sm">
            <h2 className="font-headline text-headline-md text-light-on-surface">
              4. Product Information and Availability
            </h2>
            <p>
              Brand Shopee makes reasonable efforts to ensure that product
              information displayed on the website is accurate and updated.
            </p>
            <p>Product listings may include:</p>
            <ul className="list-disc pl-5 flex flex-col gap-1">
              <li>Product photographs.</li>
              <li>Product names.</li>
              <li>Brand names.</li>
              <li>Selling prices.</li>
              <li>Original prices, where applicable.</li>
              <li>Available sizes.</li>
              <li>Bust measurements.</li>
              <li>Fabric, colour and style information.</li>
              <li>Product availability.</li>
            </ul>
            <p>However, the following conditions apply:</p>
            <ol className="list-decimal pl-5 flex flex-col gap-1">
              <li>
                Product photographs are provided for reference. Actual colours
                and appearance may vary slightly depending on lighting,
                photography and screen settings.
              </li>
              <li>
                Product descriptions and measurements are provided to help
                customers understand the product.
              </li>
              <li>
                Bust measurements and size information are approximate and may
                vary slightly between products and brands.
              </li>
              <li>Product availability can change at any time.</li>
              <li>
                A product displayed on the website may already have been sold or
                become unavailable before a customer visits the store.
              </li>
              <li>
                Brand Shopee reserves the right to correct inaccurate product
                information.
              </li>
            </ol>
            <p>
              For confirmation of current stock, sizes or product details,
              customers should contact the store directly.
            </p>
          </section>

          <section className="flex flex-col gap-gutter-sm pt-gutter-sm">
            <h2 className="font-headline text-headline-md text-light-on-surface">
              5. Prices and Offers
            </h2>
            <p>Prices displayed on the website are provided for informational purposes.</p>
            <ul className="list-disc pl-5 flex flex-col gap-1">
              <li>Prices are subject to change without prior notice.</li>
              <li>The displayed price may occasionally contain errors or outdated information.</li>
              <li>
                Original prices and discounted prices, where displayed, are
                subject to confirmation at the physical store.
              </li>
              <li>Promotional offers may have specific validity periods and conditions.</li>
              <li>An expired or withdrawn promotion is no longer applicable.</li>
              <li>
                Promotional announcements do not automatically guarantee that
                every product qualifies for an offer.
              </li>
            </ul>
            <p>
              The final applicable price will be confirmed by Brand Shopee at
              the physical store before purchase.
            </p>
          </section>

          <section className="flex flex-col gap-gutter-sm pt-gutter-sm">
            <h2 className="font-headline text-headline-md text-light-on-surface">
              6. No Online Purchase or Reservation
            </h2>
            <p>This website is a product catalogue, not an online shopping platform.</p>
            <p>Therefore:</p>
            <ul className="list-disc pl-5 flex flex-col gap-1">
              <li>Adding a product to a wishlist does not mean that it has been purchased.</li>
              <li>Viewing a product does not reserve it.</li>
              <li>Saving a product does not guarantee its availability.</li>
              <li>Sharing a product link does not create an order.</li>
              <li>No online payment is collected through the website.</li>
              <li>No delivery or shipping service is promised through the website.</li>
            </ul>
            <p>Customers must visit the physical store to purchase products.</p>
            <p>Products are subject to availability at the time of purchase.</p>
          </section>

          <section className="flex flex-col gap-gutter-sm pt-gutter-sm">
            <h2 className="font-headline text-headline-md text-light-on-surface">
              7. No Customer Accounts Required
            </h2>
            <p>
              This website is open for public browsing without creating a
              customer account or providing personal contact details.
            </p>
          </section>

          <section className="flex flex-col gap-gutter-sm pt-gutter-sm">
            <h2 className="font-headline text-headline-md text-light-on-surface">
              8. Wishlist and Saved Products
            </h2>
            <p>Visitors may save products to a wishlist stored locally in their browser.</p>
            <p>
              The wishlist is intended only to help customers remember products
              they are interested in on the same device.
            </p>
            <p>Please understand that:</p>
            <ul className="list-disc pl-5 flex flex-col gap-1">
              <li>Wishlist items are not purchased products.</li>
              <li>Wishlist items are not reserved.</li>
              <li>Wishlist data is stored locally in your browser and does not sync across devices.</li>
              <li>Product prices and availability may change.</li>
              <li>Products may be removed from the catalogue.</li>
              <li>A saved product may become unavailable at any time.</li>
            </ul>
          </section>

          <section className="flex flex-col gap-gutter-sm pt-gutter-sm">
            <h2 className="font-headline text-headline-md text-light-on-surface">
              10. Intellectual Property
            </h2>
            <p>
              Unless otherwise stated, the website&apos;s design, branding,
              original text, graphics, layout and other original content belong
              to Brand Shopee or their respective rights holders.
            </p>
            <p>
              You may not reproduce, distribute, modify, commercially exploit
              or republish website content without appropriate permission.
            </p>
            <p>
              Product photographs, brand logos and trademarks may belong to
              their respective manufacturers, brands or rights holders.
            </p>
            <p>
              Their appearance on this website does not imply that Brand Shopee
              owns those trademarks or intellectual property rights.
            </p>
            <p>
              All third-party trademarks remain the property of their respective
              owners.
            </p>
          </section>

          <section className="flex flex-col gap-gutter-sm pt-gutter-sm">
            <h2 className="font-headline text-headline-md text-light-on-surface">
              11. Third-Party Trademarks, Brand Names and Intellectual Property Disclaimer
            </h2>
            <p>
              Brand Shopee is an independent multi-brand retail business. Unless
              explicitly stated otherwise, Brand Shopee is not owned, operated,
              sponsored, endorsed or officially affiliated with any third-party
              fashion brand displayed on this website.
            </p>
            <p>
              The website may display product names, brand names, trademarks,
              logos and other identifying information belonging to their
              respective owners, including but not limited to Biba, W, Wishful,
              Jaipore and other fashion brands.
            </p>
            <p>
              Such names and marks are displayed solely for legitimate product
              identification, catalogue organisation and customer information
              purposes.
            </p>
            <p>
              All third-party brand names, logos, trademarks and related
              intellectual property remain the exclusive property of their
              respective owners.
            </p>
            <p>
              Their appearance on this website does not imply that Brand Shopee
              owns, controls, represents or claims ownership of those
              intellectual property rights.
            </p>
            <p>
              Brand Shopee does not claim to be an official distributor,
              authorised dealer, franchisee or representative of any third-party
              brand unless such a relationship has been independently
              established and expressly communicated.
            </p>
          </section>

          <section className="flex flex-col gap-gutter-sm pt-gutter-sm">
            <h2 className="font-headline text-headline-md text-light-on-surface">
              12. Product Photographs and Copyright
            </h2>
            <p>
              Product photographs displayed on the Brand Shopee website may
              include photographs taken independently by Brand Shopee,
              photographs supplied by manufacturers or suppliers, or other
              materials that Brand Shopee is legally entitled to use.
            </p>
            <p>
              Brand Shopee respects the intellectual property rights of
              manufacturers, photographers, designers, suppliers and other
              rights holders.
            </p>
            <p>
              Where third-party photographs, promotional materials or brand
              assets are used, their ownership remains with the respective
              rights holders, and their use is subject to applicable permissions,
              licences or legal exceptions.
            </p>
            <p>
              Brand Shopee does not claim ownership of third-party copyrighted
              photographs, logos, product designs, promotional artwork or other
              protected materials.
            </p>
            <p>
              Original photographs, website layouts, original written
              descriptions, graphics and other content independently created by
              Brand Shopee remain the intellectual property of Brand Shopee,
              subject to applicable third-party rights.
            </p>
            <p>
              No person may reproduce, copy, distribute, commercially exploit
              or republish Brand Shopee&apos;s original website content without
              appropriate permission.
            </p>
          </section>

          <section className="flex flex-col gap-gutter-sm pt-gutter-sm">
            <h2 className="font-headline text-headline-md text-light-on-surface">
              13. Independent Retailer and No Official Affiliation
            </h2>
            <p>
              Brand Shopee operates as an independent physical retail store
              offering products from multiple fashion brands.
            </p>
            <p>
              The listing of a product or brand on this website does not
              establish or imply:
            </p>
            <ul className="list-disc pl-5 flex flex-col gap-1">
              <li>An official partnership with the brand.</li>
              <li>An authorised dealership or distributorship.</li>
              <li>A franchise relationship.</li>
              <li>Sponsorship or endorsement.</li>
              <li>Ownership of the brand&apos;s trademarks or designs.</li>
              <li>
                Any representation that Brand Shopee is the official website of
                the displayed brand.
              </li>
            </ul>
            <p>
              All products are presented for customer information and
              identification.
            </p>
            <p>
              Customers seeking confirmation of a particular brand&apos;s
              official distribution or warranty arrangements should contact the
              respective brand directly.
            </p>
          </section>

          <section className="flex flex-col gap-gutter-sm pt-gutter-sm">
            <h2 className="font-headline text-headline-md text-light-on-surface">
              14. Intellectual Property Complaints and Takedown Requests
            </h2>
            <p>
              Brand Shopee respects the intellectual property rights of third
              parties.
            </p>
            <p>
              If a trademark owner, copyright owner, authorised representative
              or other legitimate rights holder believes that any material
              displayed on this website infringes their intellectual property
              rights, they may contact Brand Shopee using the official contact
              details published on the website.
            </p>
            <p>A complaint should include:</p>
            <ul className="list-disc pl-5 flex flex-col gap-1">
              <li>Name and contact information of the complainant.</li>
              <li>
                Identification of the relevant copyrighted work, trademark or
                other protected material.
              </li>
              <li>The specific website URL or material being questioned.</li>
              <li>An explanation of the alleged infringement.</li>
              <li>
                Evidence of ownership or authority to act on behalf of the
                rights holder, where applicable.
              </li>
            </ul>
            <p>
              Brand Shopee will review legitimate complaints and may remove,
              replace or modify disputed material where appropriate.
            </p>
            <p>
              Submitting a complaint does not automatically establish
              infringement, and Brand Shopee reserves the right to request
              additional information before taking action.
            </p>
            <p>
              Nothing in this section limits any rights or remedies available to
              either party under applicable law.
            </p>
          </section>

          <section className="flex flex-col gap-gutter-sm pt-gutter-sm">
            <h2 className="font-headline text-headline-md text-light-on-surface">
              15. No Waiver of Third-Party Rights
            </h2>
            <p>
              Nothing in these Terms and Conditions is intended to transfer,
              appropriate, weaken or eliminate the intellectual property rights
              of any third-party brand, manufacturer, designer, photographer or
              rights holder.
            </p>
            <p>
              Brand Shopee acknowledges that all applicable copyright,
              trademark, design and other intellectual property protections
              remain governed by applicable law.
            </p>
            <p>
              The use of a third-party name or mark for genuine product
              identification does not mean that Brand Shopee claims ownership of
              that mark or intends to misrepresent its commercial relationship
              with the relevant brand.
            </p>
          </section>

          <section className="flex flex-col gap-gutter-sm pt-gutter-sm">
            <h2 className="font-headline text-headline-md text-light-on-surface">
              16. Third-Party Brands and Services
            </h2>
            <p>
              Our website may display products from third-party brands such as
              W, Biba, Wishful, Jaipore and others.
            </p>
            <p>
              These brands are independent of Brand Shopee unless expressly
              stated otherwise.
            </p>
            <p>
              Our website may also contain links to third-party platforms,
              including:
            </p>
            <ul className="list-disc pl-5 flex flex-col gap-1">
              <li>Instagram.</li>
              <li>WhatsApp.</li>
              <li>Google Maps.</li>
              <li>Other external websites.</li>
            </ul>
            <p>
              We do not control the availability, security, privacy practices or
              content of these external services.
            </p>
            <p>
              Your use of third-party platforms is subject to their respective
              terms and privacy policies.
            </p>
          </section>

          <section className="flex flex-col gap-gutter-sm pt-gutter-sm">
            <h2 className="font-headline text-headline-md text-light-on-surface">
              17. Privacy and Personal Information
            </h2>
            <p>
              Brand Shopee does not require customer registration or collect
              personal account information to browse the website or save items
              to your local wishlist.
            </p>
            <p>
              For further information about privacy and local browser storage,
              please refer to our{" "}
              <Link
                href="/privacy-policy"
                className="text-light-primary underline"
              >
                Privacy Policy
              </Link>
              .
            </p>
          </section>

          <section className="flex flex-col gap-gutter-sm pt-gutter-sm">
            <h2 className="font-headline text-headline-md text-light-on-surface">
              18. Website Availability and Technical Issues
            </h2>
            <p>
              We make reasonable efforts to keep the website accessible and
              operational. However, we do not guarantee uninterrupted
              availability.
            </p>
            <p>The website may occasionally experience:</p>
            <ul className="list-disc pl-5 flex flex-col gap-1">
              <li>Maintenance downtime.</li>
              <li>Server or database issues.</li>
              <li>Network interruptions.</li>
              <li>Authentication failures.</li>
              <li>Image-loading problems.</li>
              <li>Temporary technical errors.</li>
            </ul>
            <p>
              We reserve the right to modify, suspend or discontinue any website
              feature when reasonably necessary.
            </p>
          </section>

          <section className="flex flex-col gap-gutter-sm pt-gutter-sm">
            <h2 className="font-headline text-headline-md text-light-on-surface">
              19. Limitation of Liability
            </h2>
            <p>
              To the extent permitted by applicable law, Brand Shopee shall not
              be responsible for losses arising from:
            </p>
            <ul className="list-disc pl-5 flex flex-col gap-1">
              <li>Temporary website unavailability.</li>
              <li>Incorrect or outdated catalogue information.</li>
              <li>Changes in product availability.</li>
              <li>Minor differences between displayed photographs and actual products.</li>
              <li>Third-party website or service failures.</li>
              <li>
                Unauthorised access resulting from a user&apos;s failure to
                protect their account credentials.
              </li>
            </ul>
            <p>
              Nothing in these terms excludes or limits any rights or
              liabilities that cannot legally be excluded or limited under
              applicable Indian law.
            </p>
          </section>

          <section className="flex flex-col gap-gutter-sm pt-gutter-sm">
            <h2 className="font-headline text-headline-md text-light-on-surface">
              20. Access Restriction
            </h2>
            <p>
              Brand Shopee reserves the right to restrict website access where
              necessary, including in cases involving:
            </p>
            <ul className="list-disc pl-5 flex flex-col gap-1">
              <li>Violation of these Terms and Conditions.</li>
              <li>Fraudulent activities.</li>
              <li>Unauthorised access attempts.</li>
              <li>Abuse of website functionality.</li>
              <li>Activities that may threaten website security.</li>
            </ul>
          </section>

          <section className="flex flex-col gap-gutter-sm pt-gutter-sm">
            <h2 className="font-headline text-headline-md text-light-on-surface">
              21. Changes to These Terms
            </h2>
            <p>
              Brand Shopee may update these Terms and Conditions from time to
              time to reflect:
            </p>
            <ul className="list-disc pl-5 flex flex-col gap-1">
              <li>Changes in website functionality.</li>
              <li>Changes in business operations.</li>
              <li>Legal or regulatory requirements.</li>
              <li>Security improvements.</li>
              <li>Other operational requirements.</li>
            </ul>
            <p>
              Updated terms will be published on this page with a revised Last
              Updated date.
            </p>
          </section>

          <section className="flex flex-col gap-gutter-sm pt-gutter-sm">
            <h2 className="font-headline text-headline-md text-light-on-surface">
              22. Governing Law and Jurisdiction
            </h2>
            <p>
              These Terms and Conditions shall be governed by the laws of India.
            </p>
            <p>
              Any disputes arising in connection with the website or these terms
              shall be handled by the competent courts having jurisdiction under
              applicable Indian law.
            </p>
            <p>
              Nothing in this section limits any consumer rights or remedies
              available under applicable law.
            </p>
          </section>

          <section className="flex flex-col gap-gutter-sm pt-gutter-sm">
            <h2 className="font-headline text-headline-md text-light-on-surface">
              23. Contact Us
            </h2>
            <p>
              For questions, concerns or clarification regarding these Terms and
              Conditions, please contact Brand Shopee using the official contact
              details published on our website.
            </p>
            <div className="p-gutter-lg rounded-sm bg-light-surface-container-low border border-light-outline-variant/60 flex flex-col gap-1 text-light-on-surface">
              <p className="font-label text-label-md uppercase tracking-wider">
                {storeSettings.store_name || "Brand Shopee"}
              </p>
              <p className="font-body text-body-sm text-light-on-surface-variant">
                Physical Retail Store – Women&apos;s Ethnic Wear
              </p>
              <p className="font-body text-body-sm">
                <strong>Store Address:</strong>{" "}
                {storeSettings.address ||
                  "As displayed on our official Store page."}
              </p>
              <p className="font-body text-body-sm tabular-nums">
                <strong>Phone / WhatsApp:</strong>{" "}
                {storeSettings.phone ||
                  "As displayed on our official Store page."}
              </p>
            </div>
          </section>

          <p className="pt-gutter-md border-t border-light-outline-variant/60 font-medium text-light-on-surface">
            By using the Brand Shopee website, you acknowledge that you have
            read and understood these Terms and Conditions.
          </p>
        </div>
      </article>
    </CustomerShell>
  );
}
