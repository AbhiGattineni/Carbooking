import React from 'react';
import { Link } from 'react-router-dom';
import { FiArrowLeft } from 'react-icons/fi';
import { Card } from '../components/common';

const RefundCancellationPolicy = () => {
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-md shadow-soft sticky top-0 z-50 border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <Link to="/" className="inline-flex items-center gap-2 text-gray-600 hover:text-primary-600 transition-colors">
            <FiArrowLeft className="w-5 h-5" />
            <span className="font-medium">Back to Home</span>
          </Link>
        </div>
      </header>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <Card className="p-6 sm:p-8 lg:p-10 border-0 shadow-soft">
          <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-6">Refund and Cancellation Policy</h1>
          
          <div className="prose prose-sm sm:prose-base max-w-none text-gray-700 space-y-6">
            <div>
              <p className="text-sm text-gray-600 mb-4">
                <strong>Last Updated:</strong> {new Date().toLocaleDateString('en-IN', { year: 'numeric', month: 'long', day: 'numeric' })}
              </p>
            </div>

            <section>
              <p className="mb-4">
                This refund and cancellation policy outlines how you can cancel or seek a refund for a product / service 
                that you have purchased through the Platform. Under this policy:
              </p>
            </section>

            <section>
              <ol className="list-decimal list-inside space-y-4 ml-4">
                <li>
                  <p className="mb-2">
                    Cancellations will only be considered if the request is made within <strong>7 days</strong> of placing the order. However, 
                    cancellation requests may not be entertained if the orders have been communicated to such sellers / 
                    merchant(s) listed on the Platform and they have initiated the process of shipping them, or the 
                    product is out for delivery. In such an event, you may choose to reject the product at the doorstep.
                  </p>
                </li>
                <li>
                  <p className="mb-2">
                    <strong>9110736115</strong> does not accept cancellation requests for perishable items like flowers, eatables, etc. 
                    However, the refund / replacement can be made if the user establishes that the quality of the 
                    product delivered is not good.
                  </p>
                </li>
                <li>
                  <p className="mb-2">
                    In case of receipt of damaged or defective items, please report to our customer service team. The 
                    request would be entertained once the seller/ merchant listed on the Platform, has checked and 
                    determined the same at its own end. This should be reported within <strong>7 days</strong> of receipt of products.
                  </p>
                </li>
                <li>
                  <p className="mb-2">
                    In case you feel that the product received is not as shown on the site or as per your expectations, 
                    you must bring it to the notice of our customer service within <strong>7 days</strong> of receiving the product. The 
                    customer service team after looking into your complaint will take an appropriate decision.
                  </p>
                </li>
                <li>
                  <p className="mb-2">
                    In case of complaints regarding the products that come with a warranty from the manufacturers, 
                    please refer the issue to them.
                  </p>
                </li>
                <li>
                  <p className="mb-2">
                    In case of any refunds approved by <strong>9110736115</strong>, it will take <strong>7 days</strong> for the refund to be processed 
                    to you.
                  </p>
                </li>
              </ol>
            </section>

            <section className="mt-8">
              <h2 className="text-xl font-bold text-gray-900 mb-4">Contact Us</h2>
              <p className="mb-2">For any queries regarding refunds or cancellations, please contact us at:</p>
              <p className="mb-2"><strong>Phone:</strong> 9110736115</p>
              <p className="mb-2"><strong>Time:</strong> Monday - Friday (9:00 - 18:00)</p>
            </section>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default RefundCancellationPolicy;

