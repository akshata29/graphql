import { gql } from '@apollo/client'

export const LIST_REVIEWS_WITH_SENTIMENT = gql`
  query ListReviewsWithSentiment($limit: Int) {
    productReviewSentiments(first: $limit) {
      items {
        review_id
        product_id
        product_name
        comment
        sentimentScore
        sentimentLabel
        created_at
     }
    }
  }
`

export const TOP_PRODUCTS = gql`
  query TopProducts($limit: Int = 10) {
    topProducts(first: $limit) {
      items {
        product_id
        product_name
        totalSales
        unitsSold
        avgSentimentScore 
     }
    }
  }
`

export const BOTTOM_PRODUCTS = gql`
  query BottomProducts($limit: Int = 10) {
    bottomProducts(first: $limit) {
      items {
         product_id
         product_name
         totalSales
         unitsSold
         avgSentimentScore
      }
    }
  }
`
